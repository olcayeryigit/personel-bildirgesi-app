const { app, BrowserWindow } = require('electron');
const path = require('path');
require('electron-reload')(__dirname);
const remoteMain = require('@electron/remote/main');

remoteMain.initialize();

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  remoteMain.enable(win.webContents);
  win.loadFile('index.html');
}

app.whenReady().then(createWindow);