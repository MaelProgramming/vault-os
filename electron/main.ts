import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import * as pty from 'node-pty';
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { createCipheriv, createDecipheriv, scryptSync, randomBytes } from 'node:crypto';

// --- CONFIGURATION PATH ESM ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;

// --- CONFIGURATION CHIFFREMENT (Elite Security) ---
const VAULT_SECRET = "Vault-Elite-Mael-2026"; // Ta clé de chiffrement
const ALGORITHM = 'aes-256-cbc';
const SALT = 'gold-standard-salt';

function encrypt(text: string) {
    const iv = randomBytes(16);
    const key = scryptSync(VAULT_SECRET, SALT, 32);
    const cipher = createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
}

function decrypt(text: string) {
    try {
        const [ivHex, encryptedHex] = text.split(':');
        const iv = Buffer.from(ivHex, 'hex');
        const key = scryptSync(VAULT_SECRET, SALT, 32);
        const decipher = createDecipheriv(ALGORITHM, key, iv);
        let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch (e) { return "DOCUMENT CORROMPU OU ACCÈS REFUSÉ"; }
}

// --- INITIALISATION DU SHELL RÉEL (BASH) ---
const shell = pty.spawn('bash', [], {
    name: 'xterm-color',
    cols: 80,
    rows: 24,
    cwd: process.env.HOME,
    env: process.env as any
});

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        frame: false, // Look Old Money sans bordures
        backgroundColor: '#F5F5DC',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
    });

    mainWindow.loadURL('http://localhost:5173');

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// --- LES TUYAUX (IPC) ---

// 1. TERMINAL : Flux Bash -> React
shell.onData((data) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('terminal-output', data);
    }
});

// 2. TERMINAL : Flux React -> Bash
ipcMain.on('terminal-input', (_event, data) => {
    shell.write(data);
});

// 3. SYSTÈME : Quitter l'OS
ipcMain.on('quit-app', () => {
    app.quit();
});

// 4. FINDER : Lecture des dossiers réels
ipcMain.handle('read-directory', async (_event, dirPath: string) => {
    try {
        const files = await readdir(dirPath);
        return files;
    } catch (e: any) {
        return { error: e.message };
    }
});

// 5. VAULT : Lecture chiffrée
ipcMain.handle('read-vault-file', async (_event, fileName: string) => {
    const filePath = path.join(process.env.HOME!, '.vault_data', fileName);
    try {
        const rawData = await readFile(filePath, 'utf-8');
        return decrypt(rawData);
    } catch {
        return "";
    }
});

// 6. VAULT : Écriture chiffrée
ipcMain.handle('save-vault-file', async (_event, { fileName, content }) => {
    const dir = path.join(process.env.HOME!, '.vault_data');
    try {
        await mkdir(dir, { recursive: true });
        const encryptedContent = encrypt(content);
        await writeFile(path.join(dir, fileName), encryptedContent, 'utf-8');
        return { success: true };
    } catch (e: any) {
        console.error("Erreur Kernel Vault:", e.message);
        return { success: false, error: e.message };
    }
});

// --- CYCLE DE VIE ---

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});