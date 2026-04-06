import { motion } from 'framer-motion';

import { X } from 'lucide-react';
import { useOS, type WindowInstance } from '../../store/useOS';


// 1. Importe ton nouveau composant (crée le fichier Terminal.tsx avant !)
import { TerminalApp } from '../Apps/Terminal';
import { FinderApp } from '../Apps/Finder';
import { VaultApp } from '../Apps/Vault'

export const Window = ({ win }: { win: WindowInstance }) => {
    const { focusWindow, closeWindow } = useOS();

    // 2. Fonction de rendu dynamique
    const renderApp = () => {
        switch (win.appId) {
            case 'terminal':
                return <TerminalApp />;
            case 'finder':
                return <FinderApp />;
            case 'vault':
                return <VaultApp />;
            case 'settings':
                return <div className="p-4 text-center">Configuration du Kernel Vault v13</div>;
            default:
                return <div className="p-4">Application inconnue</div>;
        }
    };

    return (
        <motion.div
            drag
            dragMomentum={false}
            // Très important : focusWindow au clic pour passer la fenêtre devant
            onPointerDown={() => focusWindow(win.id)}
            // Utilise les props animate de framer-motion pour le spawn
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
                zIndex: win.zIndex,
                position: 'absolute',
                top: win.position.y,
                left: win.position.x
            }}
            className="w-[640px] h-[480px] bg-[#F5F5DC] border border-[#D4AF37] shadow-2xl rounded-sm overflow-hidden flex flex-col"
        >
            {/* Barre de titre */}
            <div className="h-8 bg-[#1A1A1A] flex justify-between items-center px-3 cursor-move border-b border-[#D4AF37]/20 select-none">
                <span className="text-[#D4AF37] font-serif italic text-sm tracking-wide">
                    {win.title}
                </span>

                <button
                    onClick={(e) => {
                        e.stopPropagation(); // Évite de focus la fenêtre en la fermant
                        closeWindow(win.id);
                    }}
                    className="hover:bg-red-900 p-1 rounded-sm transition-colors group"
                >
                    <X className="w-4 h-4 text-[#D4AF37] group-hover:text-white" strokeWidth={1} />
                </button>
            </div>

            {/* Contenu de l'App - C'est ici que la magie opère */}
            <div className="flex-1 overflow-hidden bg-white/50">
                {renderApp()}
            </div>
        </motion.div>
    );
};