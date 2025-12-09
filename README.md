# Launcher AppsFlyer

Launcher de aplicaciones desarrollado con Electron para ejecutar juegos y aplicaciones en pantalla completa.

## Características

- 🎮 **Lanzamiento de juegos locales**: Ejecuta aplicaciones instaladas como Angry Birds 2
- 🎯 **Aplicaciones UWP**: Soporte para aplicaciones de Microsoft Store (Candy Crush Saga)
- 🌐 **Navegación web**: Abre páginas web en pantalla completa
- 🖥️ **Modo kiosko**: Pantalla completa sin bordes ni barra de tareas
- 🎨 **Interfaz moderna**: Diseño con efectos glassmorphism y animaciones suaves
- 🔒 **Modal de confirmación**: Confirmación antes de cerrar la aplicación

## Tecnologías

- **Electron**: Framework principal para aplicaciones de escritorio
- **Node.js**: Backend y gestión de procesos
- **PowerShell**: Integración con Windows para control de ventanas y barra de tareas
- **HTML/CSS/JavaScript**: Frontend de la interfaz

## Requisitos previos

- Node.js (v14 o superior)
- npm (v6 o superior)
- Windows 10/11
- PowerShell

## Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/TobiasIni/launcherAppFlyers.git
cd launcherAppFlyers
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar las rutas de las aplicaciones en `main.js`:
```javascript
// Línea 156 - Ruta de Angry Birds
const gamePath = "C:\\Ruta\\A\\Tu\\Juego\\Angry Birds 2.exe";
```

## Uso

Ejecutar en modo desarrollo:
```bash
npm start
```

## Estructura del proyecto

```
launcherAppFlyers/
├── app/
│   ├── index.html       # Interfaz principal del launcher
│   ├── launcher.js      # Lógica del frontend
│   └── style.css        # Estilos de la aplicación
├── public/
│   ├── angrybirds.webp  # Icono de Angry Birds
│   ├── Candycrush.png   # Icono de Candy Crush
│   ├── Appsflyer.png    # Logo de AppsFlyer
│   ├── estrellas.png    # Decoración de estrellas
│   └── bg_EOY.jpeg      # Imagen de fondo
├── main.js              # Proceso principal de Electron
├── preload.js           # Script de preload para IPC
└── package.json         # Configuración del proyecto
```

## Características principales

### Gestión de ventanas
- Modo fullscreen y kiosk para experiencia inmersiva
- Sin marcos ni bordes de ventana
- Control de la barra de tareas de Windows

### Lanzamiento de aplicaciones
- **Angry Birds 2**: Ejecuta el juego desde ruta local
- **Candy Crush Saga**: Lanza aplicación UWP desde Microsoft Store
- **Navegación web**: Carga páginas web en el navegador integrado

### Interfaz de usuario
- Botones con efectos hover y glassmorphism
- Animaciones suaves y transiciones
- Modal de confirmación para cerrar
- Overlay para volver al launcher desde aplicaciones web

## Funcionalidades de Windows

### Ocultar/Mostrar barra de tareas
El launcher oculta automáticamente la barra de tareas de Windows cuando se ejecuta una aplicación y la restaura al volver al launcher.

### Maximizar ventanas
Utiliza PowerShell y la API de Windows para maximizar automáticamente las ventanas de los juegos.

## Eventos IPC

- `open-web`: Abre una URL en el navegador de Electron
- `launch-game`: Lanza Angry Birds 2
- `launch-candycrush`: Lanza Candy Crush Saga
- `close-app`: Vuelve al launcher
- `exit-app`: Cierra completamente la aplicación

## Personalización

### Cambiar aplicaciones
Edita `main.js` para cambiar las rutas o comandos de las aplicaciones:

```javascript
// Para juegos locales
const gamePath = "C:\\Ruta\\A\\Tu\\Aplicación.exe";

// Para aplicaciones UWP
const cmd = `cmd.exe /c start "" shell:AppsFolder\\PackageFamilyName!AppId`;
```

### Modificar interfaz
- `app/style.css`: Estilos y colores
- `app/index.html`: Estructura HTML
- `app/launcher.js`: Comportamiento del frontend

## Build para producción

Para crear un ejecutable distribuible (requiere electron-builder):

1. Instalar electron-builder:
```bash
npm install --save-dev electron-builder
```

2. Agregar scripts de build en `package.json`:
```json
"scripts": {
  "start": "electron .",
  "build": "electron-builder"
}
```

3. Ejecutar build:
```bash
npm run build
```

## Solución de problemas

### La aplicación no encuentra los juegos
- Verifica que las rutas en `main.js` sean correctas
- Para aplicaciones UWP, verifica el Package Family Name

### La barra de tareas no se oculta
- Ejecuta PowerShell como administrador
- Verifica que la política de ejecución permita scripts

### Los juegos no se maximizan
- Asegúrate de que PowerShell tenga permisos suficientes
- Aumenta el timeout en los scripts si los juegos tardan en cargar

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Autor

Desarrollado para AppsFlyer

## Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para sugerencias o mejoras.

