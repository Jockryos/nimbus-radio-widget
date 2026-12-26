const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('widgetAPI', {
  isDesktopWidget: true,
  toggleAlwaysOnTop: () => ipcRenderer.invoke('widget:toggle-pin'),
  getAlwaysOnTop: () => ipcRenderer.invoke('widget:get-pin'),
  minimizeToTray: () => ipcRenderer.send('widget:minimize'),
  closeWidget: () => ipcRenderer.send('widget:close'),
  onTrayCommand: (callback) => {
    ipcRenderer.on('tray:command', (_event, cmd) => callback(cmd));
  },
});
