# Guía de Configuración

## Configuración de Aplicaciones

### Angry Birds 2 (Juego Local)

Para configurar Angry Birds 2, edita el archivo `main.js` en la línea 156:

```javascript
const gamePath = "C:\\Users\\TU_USUARIO\\OneDrive\\Escritorio\\Angry Birds 2\\Angry Birds 2.exe";
```

Reemplaza la ruta con la ubicación donde tienes instalado Angry Birds 2 en tu sistema.

### Candy Crush Saga (Aplicación UWP)

Candy Crush Saga viene preconfigurado para la Microsoft Store. Si tienes una versión diferente, puedes encontrar el Package Family Name ejecutando este comando en PowerShell:

```powershell
Get-AppxPackage | Where-Object {$_.Name -like "*Candy*"} | Select-Object Name, PackageFamilyName
```

Luego actualiza la línea 169 en `main.js`:

```javascript
const cmd = `cmd.exe /c start "" shell:AppsFolder\\PACKAGE_FAMILY_NAME!App`;
```

### Agregar Nuevas Aplicaciones

#### Para Juegos Locales (.exe)

1. Agrega un nuevo handler IPC en `main.js`:

```javascript
ipcMain.on("launch-tu-juego", () => {
  const gamePath = "C:\\Ruta\\A\\Tu\\Juego.exe";
  
  console.log("Abriendo Tu Juego...");
  hideTaskbar();
  
  const child = spawn(gamePath, { detached: true });
  
  // ... resto del código de maximización
});
```

2. Expón la función en `preload.js`:

```javascript
contextBridge.exposeInMainWorld("launcherAPI", {
    // ... otras funciones
    launchTuJuego: () => ipcRenderer.send("launch-tu-juego")
});
```

3. Agrega el botón en `app/index.html`:

```html
<div class="card" id="btn-tu-juego">
    <img src="../public/tu-icono.png" class="icon">
    <span>Tu Juego</span>
</div>
```

4. Conecta el evento en `app/launcher.js`:

```javascript
const btnTuJuego = document.getElementById("btn-tu-juego");
if (btnTuJuego) {
    btnTuJuego.onclick = () => {
        if (window.launcherAPI && window.launcherAPI.launchTuJuego) {
            window.launcherAPI.launchTuJuego();
        }
    };
}
```

#### Para Aplicaciones UWP (Microsoft Store)

1. Encuentra el Package Family Name con PowerShell:

```powershell
Get-AppxPackage | Where-Object {$_.Name -like "*NombreDeLaApp*"} | Select-Object Name, PackageFamilyName
```

2. Sigue los mismos pasos anteriores pero usa este comando en lugar de `spawn`:

```javascript
const cmd = `cmd.exe /c start "" shell:AppsFolder\\PACKAGE_FAMILY_NAME!App`;
exec(cmd, (error) => {
    // manejo de errores
});
```

#### Para Páginas Web

1. Simplemente usa el handler `open-web` existente:

```javascript
const btnWeb = document.getElementById("btn-web");
if (btnWeb) {
    btnWeb.onclick = () => {
        window.launcherAPI.openWeb("https://tu-url.com");
    };
}
```

## Personalización de la Interfaz

### Cambiar Colores

Edita `app/style.css` para cambiar los colores de los botones:

```css
#btn-tu-juego {
    background: #TU_COLOR;
}

#btn-tu-juego:hover {
    background: #TU_COLOR_HOVER;
}
```

### Cambiar Imagen de Fondo

Reemplaza el archivo `public/bg_EOY.jpeg` con tu propia imagen y asegúrate de que tenga el mismo nombre, o actualiza la ruta en `app/style.css`:

```css
body {
    background-image: url('../public/tu-imagen.jpeg');
}
```

### Cambiar Logo

Reemplaza `public/Appsflyer.png` con tu logo o actualiza la referencia en `app/index.html`:

```html
<img src="../public/tu-logo.png" alt="Logo" class="logo">
```

## Configuración de Ventana

### Tamaño y Modo de Pantalla

En `main.js`, función `createWindow()` (línea 6-18):

```javascript
const win = new BrowserWindow({
    width: 1920,        // Ancho de la ventana
    height: 1080,       // Alto de la ventana
    fullscreen: true,   // Pantalla completa
    frame: false,       // Sin marco de ventana
    kiosk: true,        // Modo kiosko (no se puede salir con Alt+F4)
    // ...
});
```

### Desactivar Modo Kiosko

Si quieres poder salir con Alt+F4, cambia:

```javascript
kiosk: false,
```

## Timeouts y Tiempos de Espera

Los scripts esperan 3 segundos antes de maximizar las ventanas. Si tus aplicaciones tardan más en cargar, aumenta el timeout en `main.js`:

```javascript
setTimeout(() => {
    // código de maximización
}, 3000); // Cambia 3000 (3 segundos) por el tiempo que necesites
```

## Solución de Problemas con PowerShell

Si los scripts de PowerShell no funcionan, ejecuta esto como administrador:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Variables de Entorno

Puedes crear un archivo `.env` (no incluido en git) para configurar rutas:

```env
ANGRY_BIRDS_PATH=C:\Ruta\A\Angry Birds 2\Angry Birds 2.exe
CANDY_CRUSH_PACKAGE=king.com.CandyCrushSaga_kgqvnymyfvs32!App
```

Luego instala `dotenv`:

```bash
npm install dotenv
```

Y carga las variables en `main.js`:

```javascript
require('dotenv').config();

const gamePath = process.env.ANGRY_BIRDS_PATH;
```

## Depuración

Para ver la consola de desarrollador (útil para debugging), comenta o elimina esta línea en `main.js`:

```javascript
// win.webContents.openDevTools(); // Descomenta para ver DevTools
```

También puedes iniciar en modo desarrollo con:

```bash
npm run dev
```

