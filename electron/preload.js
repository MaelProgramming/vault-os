const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    // --- SYSTÈME ---
    quit: () => ipcRenderer.send('quit-app'),

    // --- TERMINAL RÉEL (PTY) ---
    // Envoie les frappes de touches au Bash
    sendToTerminal: (data) => ipcRenderer.send('terminal-input', data),

    // Écoute le flux de sortie du Bash pour l'afficher dans xterm.js
    onTerminalData: (callback) => {
        const subscription = (event, data) => callback(data);
        ipcRenderer.on('terminal-output', subscription);
        // Retourne une fonction de nettoyage pour useEffect
        return () => ipcRenderer.removeListener('terminal-output', subscription);
    },

    // --- FINDER (SYSTÈME DE FICHIERS) ---
    // Lit le contenu d'un dossier réel
    readDir: (path) => ipcRenderer.invoke('read-directory', path),

    // --- THE VAULT (ARCHIVES SÉCURISÉES) ---
    // Lit un secret dans .vault_data
    readVaultFile: (fileName) => ipcRenderer.invoke('read-vault-file', fileName),

    // Sauvegarde un secret dans .vault_data
    saveVaultFile: (fileName, content) => ipcRenderer.invoke('save-vault-file', { fileName, content }),

    // Méthode générique si tu as besoin d'autres invokes plus tard
    invoke: (channel, data) => ipcRenderer.invoke(channel, data),
});