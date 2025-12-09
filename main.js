const { app, BrowserWindow, ipcMain } = require("electron");
const { spawn, exec } = require("child_process");
const path = require("node:path");
const fs = require("fs");

// Funciones para ocultar/mostrar la barra de tareas de Windows
function hideTaskbar() {
  const psScript = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Taskbar {
    [DllImport("user32.dll")]
    public static extern IntPtr FindWindow(string className, string windowName);
    
    [DllImport("user32.dll")]
    public static extern int ShowWindow(IntPtr hwnd, int command);
    
    public const int SW_HIDE = 0;
    public const int SW_SHOW = 5;
}
"@

$taskbar = [Taskbar]::FindWindow("Shell_TrayWnd", $null)
[Taskbar]::ShowWindow($taskbar, 0)
Write-Host "Barra de tareas oculta"
`;
  
  const scriptPath = path.join(__dirname, 'temp_hide_taskbar.ps1');
  fs.writeFileSync(scriptPath, psScript, 'utf8');
  
  exec(`powershell -ExecutionPolicy Bypass -File "${scriptPath}"`, (error, stdout) => {
    try {
      fs.unlinkSync(scriptPath);
    } catch (e) {}
    
    if (error) {
      console.error("Error al ocultar barra de tareas:", error.message);
    } else {
      console.log(stdout.trim());
    }
  });
}

function showTaskbar() {
  const psScript = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Taskbar {
    [DllImport("user32.dll")]
    public static extern IntPtr FindWindow(string className, string windowName);
    
    [DllImport("user32.dll")]
    public static extern int ShowWindow(IntPtr hwnd, int command);
    
    public const int SW_HIDE = 0;
    public const int SW_SHOW = 5;
}
"@

$taskbar = [Taskbar]::FindWindow("Shell_TrayWnd", $null)
[Taskbar]::ShowWindow($taskbar, 5)
Write-Host "Barra de tareas mostrada"
`;
  
  const scriptPath = path.join(__dirname, 'temp_show_taskbar.ps1');
  fs.writeFileSync(scriptPath, psScript, 'utf8');
  
  exec(`powershell -ExecutionPolicy Bypass -File "${scriptPath}"`, (error, stdout) => {
    try {
      fs.unlinkSync(scriptPath);
    } catch (e) {}
    
    if (error) {
      console.error("Error al mostrar barra de tareas:", error.message);
    } else {
      console.log(stdout.trim());
    }
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: true,
    frame: false,
    kiosk: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile("./app/index.html");

  // Inyectar overlay cuando se carga una página web
  win.webContents.on("did-finish-load", () => {
    const url = win.webContents.getURL();
    // Si no es el launcher (index.html), inyectar el overlay
    if (!url.includes("index.html") && !url.startsWith("file://")) {
      injectOverlay(win);
    }
    // No ejecutar JavaScript en el launcher para evitar interferencias
  });
}

function injectOverlay(win) {
  const overlayHTML = `
    <div id="overlay-close" class="overlay-close" style="position: fixed; top: 20px; right: 20px; z-index: 10000; pointer-events: auto;">
      <button id="btn-close-app" class="btn-close" style="background: rgba(255, 255, 255, 0.9); border: 2px solid rgba(0, 0, 0, 0.2); border-radius: 25px; padding: 12px 24px; font-size: 18px; font-weight: 700; color: #000; cursor: pointer; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2); transition: all 0.2s ease; font-family: Arial, sans-serif;">✕ Volver al Launcher</button>
    </div>
  `;
  
  const overlayScript = `
    (function() {
      // Remover overlay existente si existe
      const existing = document.getElementById('overlay-close');
      if (existing) existing.remove();
      
      // Crear y agregar overlay
      const overlay = document.createElement('div');
      overlay.id = 'overlay-close';
      overlay.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 10000; pointer-events: auto;';
      
      const btn = document.createElement('button');
      btn.id = 'btn-close-app';
      btn.textContent = '✕ Volver al Launcher';
      btn.style.cssText = 'background: rgba(255, 255, 255, 0.9); border: 2px solid rgba(0, 0, 0, 0.2); border-radius: 25px; padding: 12px 24px; font-size: 18px; font-weight: 700; color: #000; cursor: pointer; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2); transition: all 0.2s ease; font-family: Arial, sans-serif;';
      
      btn.addEventListener('mouseenter', function() {
        this.style.background = 'rgba(255, 255, 255, 1)';
        this.style.transform = 'scale(1.05)';
        this.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.3)';
      });
      
      btn.addEventListener('mouseleave', function() {
        this.style.background = 'rgba(255, 255, 255, 0.9)';
        this.style.transform = 'scale(1)';
        this.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
      });
      
      btn.addEventListener('click', function() {
        if (window.launcherAPI && window.launcherAPI.closeApp) {
          window.launcherAPI.closeApp();
        }
      });
      
      overlay.appendChild(btn);
      document.body.appendChild(overlay);
    })();
  `;
  
  win.webContents.executeJavaScript(overlayScript).catch(err => {
    console.error("Error al inyectar overlay:", err);
  });
}

app.whenReady().then(() => {
  createWindow();
});

ipcMain.on("open-web", (event, url) => {
  console.log("Abriendo web:", url);
  hideTaskbar();
  const win = BrowserWindow.getAllWindows()[0];
  win.loadURL(url);
});

ipcMain.on("launch-game", () => {
  const gamePath = "C:\\Users\\inito\\OneDrive\\Escritorio\\Angry Birds 2\\Angry Birds 2.exe"; // <-- Cambiar
  
  console.log("Abriendo Angry Birds...");
  
  // Ocultar la barra de tareas de Windows
  hideTaskbar();
  
  const child = spawn(gamePath, { detached: true });
  
  // Esperar 3 segundos y luego maximizar la ventana
  setTimeout(() => {
    console.log("Intentando poner Angry Birds en fullscreen...");
    
    // Crear script de PowerShell temporal
    const psScript = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinAPI {
    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);
    
    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    
    public const int SW_MAXIMIZE = 3;
}
"@

$processes = Get-Process | Where-Object { $_.MainWindowTitle -like "*Angry Birds*" }

if ($processes) {
    $process = $processes[0]
    $hwnd = $process.MainWindowHandle
    
    Write-Host "Ventana encontrada: $($process.MainWindowTitle)"
    
    # Maximizar la ventana
    [WinAPI]::ShowWindow($hwnd, 3)
    Start-Sleep -Milliseconds 300
    
    # Traer ventana al frente
    [WinAPI]::SetForegroundWindow($hwnd)
    
    Write-Host "Aplicación maximizada exitosamente"
} else {
    Write-Host "No se encontró la ventana de Angry Birds"
}
`;
    
    const scriptPath = path.join(__dirname, 'temp_angrybirds_fullscreen.ps1');
    fs.writeFileSync(scriptPath, psScript, 'utf8');
    
    const fullscreenCmd = `powershell -ExecutionPolicy Bypass -File "${scriptPath}"`;
    
    exec(fullscreenCmd, (fsError, stdout, stderr) => {
      // Eliminar el archivo temporal
      try {
        fs.unlinkSync(scriptPath);
      } catch (e) {}
      
      if (fsError) {
        console.error("Error al maximizar:", fsError.message);
        if (stderr) console.error("stderr:", stderr);
      }
      if (stdout) {
        console.log("Resultado fullscreen:", stdout.trim());
      }
    });
  }, 3000);

  child.on("close", () => {
    console.log("Angry Birds cerrado, restaurando barra de tareas...");
    showTaskbar();
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      win.focus();
      win.loadFile("./app/index.html");
    }
  });
});

// NUEVO: Lanzar Candy Crush (UWP)
ipcMain.on("launch-candycrush", () => {
  // Usar cmd.exe con start para lanzar la app UWP correctamente
  const cmd = `cmd.exe /c start "" shell:AppsFolder\\king.com.CandyCrushSaga_kgqvnymyfvs32!App`;

  console.log("Abriendo Candy Crush...");
  
  // Ocultar la barra de tareas de Windows
  hideTaskbar();
  
  exec(cmd, (error) => {
    if (error) {
      console.error("Error al abrir Candy Crush:", error.message);
      // Si falla, restaurar la barra de tareas
      showTaskbar();
    } else {
      console.log("Candy Crush abierto exitosamente");
      
      // Esperar 3 segundos y luego maximizar la ventana
      setTimeout(() => {
        console.log("Intentando poner Candy Crush en fullscreen...");
        
        // Crear script de PowerShell temporal
        const psScript = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinAPI {
    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);
    
    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    
    public const int SW_MAXIMIZE = 3;
}
"@

$processes = Get-Process | Where-Object { $_.MainWindowTitle -like "*Candy Crush*" }

if ($processes) {
    $process = $processes[0]
    $hwnd = $process.MainWindowHandle
    
    Write-Host "Ventana encontrada: $($process.MainWindowTitle)"
    
    # Maximizar la ventana
    [WinAPI]::ShowWindow($hwnd, 3)
    Start-Sleep -Milliseconds 300
    
    # Traer ventana al frente
    [WinAPI]::SetForegroundWindow($hwnd)
    
    Write-Host "Aplicación maximizada exitosamente"
} else {
    Write-Host "No se encontró la ventana de Candy Crush"
}
`;
        
        const scriptPath = path.join(__dirname, 'temp_fullscreen.ps1');
        fs.writeFileSync(scriptPath, psScript, 'utf8');
        
        const fullscreenCmd = `powershell -ExecutionPolicy Bypass -File "${scriptPath}"`;
        
        exec(fullscreenCmd, (fsError, stdout, stderr) => {
          // Eliminar el archivo temporal
          try {
            fs.unlinkSync(scriptPath);
          } catch (e) {}
          
          if (fsError) {
            console.error("Error al maximizar:", fsError.message);
            if (stderr) console.error("stderr:", stderr);
          }
          if (stdout) {
            console.log("Resultado fullscreen:", stdout.trim());
          }
        });
      }, 3000);
    }
  });
  
  console.log("Launcher permanece en segundo plano con barra de tareas oculta");
});

// NUEVO: Lanzar Spotify Store (UWP)
ipcMain.on("launch-spotify", () => {
  const cmd = `explorer.exe shell:AppsFolder\\SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify`;

  exec(cmd, (error) => {
    if (error) {
      console.error("Error al abrir Spotify:", error);
    }
  });
  
  // Mostrar overlay en el launcher cuando se abre Spotify
  const win = BrowserWindow.getAllWindows()[0];
  if (win) {
    // Esperar un momento para asegurar que el launcher esté cargado
    setTimeout(() => {
      win.webContents.executeJavaScript(`
        const overlay = document.getElementById('overlay-close');
        if (overlay) {
          overlay.style.display = 'block';
        }
      `).catch(() => {});
    }, 100);
  }
});

// Handler para cerrar app y volver al launcher
ipcMain.on("close-app", () => {
  console.log("Volviendo al launcher, restaurando barra de tareas...");
  showTaskbar();
  const win = BrowserWindow.getAllWindows()[0];
  if (win) {
    win.focus();
    win.loadFile("./app/index.html");
  }
});

// Handler para cerrar completamente la aplicación (equivalente a Ctrl+C)
ipcMain.on("exit-app", () => {
  // Cerrar todas las ventanas
  BrowserWindow.getAllWindows().forEach(win => {
    win.close();
  });
  // Terminar el proceso como si se presionara Ctrl+C
  process.exit(0);
});
