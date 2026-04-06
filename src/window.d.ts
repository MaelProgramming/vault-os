export interface IElectronAPI {
    quit: () => void;
    sendToTerminal: (data: string) => void;
    onTerminalData: (callback: (data: string) => void) => () => void;
    readDir: (path: string) => Promise<any>;
    readVaultFile: (fileName: string) => Promise<string>;
    saveVaultFile: (fileName: string, content: string) => Promise<{ success: boolean }>;
}

declare global {
    interface Window {
        electron: IElectronAPI;
    }
}