const { app, BrowserWindow, ipcMain, dialog, nativeImage, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');

// Register custom protocol for production assets
protocol.registerSchemesAsPrivileged([
    { scheme: 'app', privileges: { standard: true, secure: true, allowServiceWorkers: true, supportFetchAPI: true } }
]);

// Simple logging
const logFile = path.join(app.getPath('userData'), 'app.log');
function log(msg) {
    const timestamp = new Date().toISOString();
    try {
        fs.appendFileSync(logFile, `[${timestamp}] ${msg}\n`);
    } catch (e) { }
    console.log(`[${timestamp}] ${msg}`);
}

function createWindow() {
    // In production, we'll load from app://./index.html to keep the base path clean
    const indexPath = path.join(__dirname, '../out/index.html');
    const hasOutDir = fs.existsSync(indexPath);
    const isDev = (process.env.NODE_ENV !== 'production' && !app.isPackaged) || !hasOutDir;

    log(`isDev: ${isDev} (hasOutDir: ${hasOutDir})`);

    const win = new BrowserWindow({
        width: 1200,
        height: 900,
        titleBarStyle: 'hiddenInset',
        backgroundColor: '#FDFBF7',
        show: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false
        },
    });

    if (isDev) {
        win.loadURL('http://localhost:3000');
        win.webContents.openDevTools({ mode: 'detach' });
    } else {
        // Load the main page. hostname is '.' to avoid confusion with files.
        win.loadURL('app://./index.html');
    }

    win.once('ready-to-show', () => win.show());

    win.webContents.on('console-message', (event, level, message, line, sourceId) => {
        log(`Renderer [${level}]: ${message} (${sourceId}:${line})`);
    });
}

app.whenReady().then(() => {
    log('App Ready');

    // Register the 'app://' protocol to serve the 'out' directory
    protocol.handle('app', (request) => {
        const url = new URL(request.url);
        // hostname + pathname gives us the path relative to 'out'
        // e.g. app://./index.html -> host is '.', path is '/index.html' -> relative is './index.html'
        // e.g. app://./_next/static/... -> host is '.', path is '/_next/static/...'

        let relativePath = path.join(url.hostname, url.pathname);

        // Remove leading dots or slashes handled by path.join
        // We want a path relative to the 'out' directory.
        const outDir = path.join(__dirname, '../out');
        let finalPath = path.join(outDir, relativePath);

        // If it's a directory or doesn't have an extension, try index.html or .html
        if (!fs.existsSync(finalPath) || !fs.statSync(finalPath).isFile()) {
            if (fs.existsSync(finalPath + '.html')) {
                finalPath += '.html';
            } else if (fs.existsSync(path.join(finalPath, 'index.html'))) {
                finalPath = path.join(finalPath, 'index.html');
            }
        }

        if (fs.existsSync(finalPath) && fs.statSync(finalPath).isFile()) {
            // log(`Serving: ${request.url} -> ${finalPath}`);
            return net.fetch('file://' + finalPath);
        } else {
            log(`File NOT FOUND: ${finalPath} (original url: ${request.url})`);
            return new Response('Not Found', { status: 404 });
        }
    });

    if (process.platform === 'darwin') {
        const iconPath = path.join(__dirname, '../build/icon.png');
        if (fs.existsSync(iconPath)) {
            app.dock.setIcon(nativeImage.createFromPath(iconPath));
        }
    }
    createWindow();
});

app.on('window-all-closed', () => {
    app.quit();
});

// IPC Handlers
ipcMain.handle('open-directory', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    return canceled ? null : filePaths[0];
});

ipcMain.handle('list-files', async (event, dirPath) => {
    try {
        return fs.readdirSync(dirPath)
            .filter(f => f.toLowerCase().endsWith('.png') && !f.startsWith('._'))
            .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
            .map(f => path.join(dirPath, f));
    } catch (e) { return []; }
});

ipcMain.handle('read-file', async (event, filePath) => {
    try {
        return `data:image/png;base64,${fs.readFileSync(filePath).toString('base64')}`;
    } catch (e) { return null; }
});

ipcMain.handle('save-file', async (event, filePath, base64Data) => {
    try {
        fs.writeFileSync(filePath, Buffer.from(base64Data.split(',')[1], 'base64'));
        return true;
    } catch (e) { return false; }
});
