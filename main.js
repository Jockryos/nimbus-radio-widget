const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let isAlwaysOnTop = true;

const WIDGET_SIZE = { width: 448, height: 152 };

function createTrayIcon() {
  return nativeImage.createFromPath(path.join(__dirname, 'tray-icon.png'));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WIDGET_SIZE.width,
    height: WIDGET_SIZE.height,
    icon: path.join(__dirname, 'icon.png'),
    frame: false,
    transparent: false,
    backgroundColor: '#1e1611',
    thickFrame: false,
    roundedCorners: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    autoHideMenuBar: true,
    alwaysOnTop: isAlwaysOnTop,
    skipTaskbar: false,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('Nimbus Radio Widget');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Mostrar / Ocultar Widget',
      click: () => {
        if (!mainWindow) return;
        if (mainWindow.isVisible()) mainWindow.hide();
        else mainWindow.show();
      },
    },
    {
      label: 'Play / Pause',
      click: () => mainWindow?.webContents.send('tray:command', 'toggle-play'),
    },
    {
      label: 'Próxima estação',
      click: () => mainWindow?.webContents.send('tray:command', 'next-station'),
    },
    { type: 'separator' },
    {
      label: 'Sair',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('click', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) mainWindow.hide();
    else mainWindow.show();
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  ipcMain.handle('widget:toggle-pin', () => {
    isAlwaysOnTop = !isAlwaysOnTop;
    mainWindow?.setAlwaysOnTop(isAlwaysOnTop);
    return isAlwaysOnTop;
  });

  ipcMain.handle('widget:get-pin', () => isAlwaysOnTop);

  ipcMain.on('widget:minimize', () => {
    mainWindow?.hide();
  });

  ipcMain.on('widget:close', () => {
    isQuitting = true;
    app.quit();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});
