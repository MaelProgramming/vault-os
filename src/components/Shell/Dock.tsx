import { motion } from 'framer-motion';
import { Terminal, FolderGit2, ShieldCheck } from 'lucide-react';
import { useOS } from '../../store/useOS';


const icons = [
    { id: 'finder', name: 'Finder', icon: FolderGit2 },
    { id: 'terminal', name: 'Terminal', icon: Terminal },
    { id: 'vault', name: 'Vault', icon: ShieldCheck },
];

export const Dock = () => {

    const openApp = useOS(s => s.openApp);

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 h-16 px-6 bg-white/20 backdrop-blur-xl border border-white/30 rounded-3xl flex items-center gap-6 shadow-2xl z-[1000]">
            {icons.map((app) => (
                <motion.button
                    key={app.id}
                    onClick={() => { openApp(app.id, app.name) }}
                    whileHover={{ y: -8, scale: 1.15 }}
                    className="relative group transition-all"
                >
                    {/* Tooltip style Old Money */}
                    <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-[#D4AF37] text-[10px] px-2 py-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity font-serif italic whitespace-nowrap">
                        {app.name}
                    </span>

                    <app.icon className="w-9 h-9 text-[#D4AF37]" strokeWidth={1} />
                </motion.button>
            ))}
        </div>
    );
};