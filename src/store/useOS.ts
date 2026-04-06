import { create } from 'zustand';

export interface WindowInstance {
    id: string;
    title: string;
    appId: string; // Pour charger l'app React (Terminal, Vault, etc.)
    zIndex: number;
    position: { x: number; y: number };
}

interface OSState {
    windows: WindowInstance[];
    focusedWindowId: string | null;

    // Fonctions du noyau
    openApp: (appId: string, title: string) => void;
    closeWindow: (id: string) => void;
    focusWindow: (id: string) => void;
}

export const useOS = create<OSState>((set) => ({
    windows: [],
    focusedWindowId: null,

    openApp: (appId, title) => set((state) => {
        // Si l'app est déjà ouverte, on la focus juste
        if (state.windows.some(w => w.appId === appId)) {
            return { focusedWindowId: state.windows.find(w => w.appId === appId)!.id };
        }

        const id = Math.random().toString(36).substring(7);
        const maxZ = state.windows.length > 0 ? Math.max(...state.windows.map(w => w.zIndex)) : 10;

        const newWindow = {
            id,
            title,
            appId,
            zIndex: maxZ + 1,
            position: { x: 100, y: 100 }
        };

        return { windows: [...state.windows, newWindow], focusedWindowId: id };
    }),

    focusWindow: (id) => set((state) => ({
        focusedWindowId: id,
        windows: state.windows.map(w => ({
            ...w,
            zIndex: w.id === id ? Math.max(...state.windows.map(win => win.zIndex), 10) + 1 : w.zIndex
        }))
    })),

    closeWindow: (id) => set((state) => ({
        windows: state.windows.filter(w => w.id !== id)
    }))
}));