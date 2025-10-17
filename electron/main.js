const { app, BrowserWindow } = require('electron')
const path = require('path')
const express = require('express')

let server

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  })

  
  const expressApp = express()
  expressApp.use(express.static(path.join(__dirname, '.output/public')))

  server = expressApp.listen(0, '0.0.0.0', () => {  
    const port = server.address().port
    win.loadURL(`http://localhost:${port}/`) 
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (server) server.close()
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
