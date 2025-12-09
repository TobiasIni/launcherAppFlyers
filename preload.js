const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("launcherAPI", {
    openWeb: (url) => ipcRenderer.send("open-web", url),
    launchGame: () => ipcRenderer.send("launch-game"),
    launchSpotify: () => ipcRenderer.send("launch-spotify"),
    launchCandyCrush: () => ipcRenderer.send("launch-candycrush"),
    closeApp: () => ipcRenderer.send("close-app"),
    exitApp: () => ipcRenderer.send("exit-app")
});
  