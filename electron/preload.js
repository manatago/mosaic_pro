const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    openDirectory: () => ipcRenderer.invoke('open-directory'),
    listFiles: (dirPath) => ipcRenderer.invoke('list-files', dirPath),
    readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
    saveFile: (filePath, base64Data) => ipcRenderer.invoke('save-file', filePath, base64Data),
});
