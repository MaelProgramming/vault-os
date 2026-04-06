import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Lock, Unlock, ArrowLeft, Save } from 'lucide-react';

export const VaultApp = () => {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [pin, setPin] = useState('');
    const [editingFile, setEditingFile] = useState<string | null>(null);
    const [content, setContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleUnlock = () => {
        // Le code d'accès de l'élite
        if (pin === '1234') {
            setIsUnlocked(true);
        } else {
            alert("ACCÈS REFUSÉ - IDENTITÉ NON VÉRIFIÉE");
            setPin('');
        }
    };

    const openSecret = async (fileName: string) => {
        // On va chercher le vrai fichier sur ta Debian via le bridge
        const data = await window.electron.readVaultFile(fileName);
        setContent(data);
        setEditingFile(fileName);
    };

    const saveSecret = async () => {
        if (!editingFile) return;
        setIsSaving(true);
        const result = await window.electron.saveVaultFile(editingFile, content);
        if (result.success) {
            setTimeout(() => {
                setIsSaving(false);
                setEditingFile(null);
            }, 600); // Petit délai pour le feeling "chiffrement en cours"
        }
    };

    return (
        <div className="h-full bg-[#1A1A1A] text-[#D4AF37] font-serif flex items-center justify-center relative overflow-hidden select-none">
            <AnimatePresence mode="wait">
                {!isUnlocked ? (
                    /* --- ÉCRAN DE VERROUILLAGE --- */
                    <motion.div
                        key="login"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex flex-col items-center gap-8"
                    >
                        <Lock size={40} strokeWidth={1} className="opacity-40 animate-pulse" />
                        <div className="text-center space-y-2">
                            <h2 className="uppercase tracking-[0.5em] text-[10px] opacity-70">Vault Authentication</h2>
                            <p className="text-[9px] uppercase tracking-widest opacity-30 italic">Restricted Area - Level 5 Clearance</p>
                        </div>

                        <input
                            type="password"
                            autoFocus
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                            className="bg-transparent border-b border-[#D4AF37]/20 text-center text-3xl outline-none tracking-[0.6em] w-40 font-mono pb-2 focus:border-[#D4AF37]/60 transition-colors"
                            placeholder="****"
                        />

                        <button
                            onClick={handleUnlock}
                            className="text-[10px] uppercase border border-[#D4AF37]/30 px-10 py-3 hover:bg-[#D4AF37] hover:text-black transition-all duration-500 tracking-[0.2em]"
                        >
                            Verify Identity
                        </button>
                    </motion.div>

                ) : editingFile ? (
                    /* --- ÉDITEUR DE SECRET --- */
                    <motion.div
                        key="editor"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full h-full p-8 flex flex-col bg-[#161616]"
                    >
                        <div className="flex justify-between items-center mb-8 border-b border-[#D4AF37]/10 pb-4">
                            <button
                                onClick={() => setEditingFile(null)}
                                className="flex items-center gap-2 text-[10px] uppercase tracking-widest opacity-50 hover:opacity-100 transition-opacity"
                            >
                                <ArrowLeft size={14} /> Retour
                            </button>
                            <span className="text-[11px] uppercase tracking-[0.3em] font-bold italic">{editingFile}</span>
                            <div className="w-12"></div> {/* Spacer */}
                        </div>

                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="flex-1 bg-transparent border border-[#D4AF37]/5 p-6 outline-none resize-none font-mono text-sm text-white/70 leading-relaxed placeholder:opacity-10"
                            placeholder="Écrivez vos secrets ici..."
                            autoFocus
                        />

                        <button
                            onClick={saveSecret}
                            disabled={isSaving}
                            className="mt-6 border border-[#D4AF37]/30 py-4 text-[10px] uppercase tracking-[0.3em] hover:bg-[#D4AF37] hover:text-black transition-all disabled:opacity-30 flex items-center justify-center gap-3"
                        >
                            {isSaving ? "Chiffrement en cours..." : <><Save size={14} /> Sceller le document</>}
                        </button>
                    </motion.div>

                ) : (
                    /* --- LISTE DES ARCHIVES --- */
                    <motion.div
                        key="content"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full h-full p-10 flex flex-col items-center"
                    >
                        <ShieldCheck size={32} strokeWidth={1} className="mb-6 opacity-60" />
                        <div className="text-center mb-12">
                            <h2 className="uppercase tracking-[0.4em] text-[11px] font-bold">Archives Classées</h2>
                            <div className="h-[1px] w-12 bg-[#D4AF37]/30 mx-auto mt-2"></div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 w-full max-w-lg">
                            {['Clés SSH', 'Crypto Wallet', 'Journal', 'Codes Accès'].map((item) => (
                                <button
                                    key={item}
                                    onClick={() => openSecret(item)}
                                    className="relative h-32 border border-[#D4AF37]/10 bg-white/[0.02] flex flex-col items-center justify-center gap-3 group hover:border-[#D4AF37]/50 transition-all duration-500 overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-[#D4AF37]/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                                    <Unlock size={18} strokeWidth={1} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                                    <span className="text-[10px] uppercase tracking-[0.2em] font-medium italic z-10">{item}</span>
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setIsUnlocked(false)}
                            className="mt-12 text-[9px] uppercase tracking-[0.3em] opacity-30 hover:opacity-100 transition-opacity"
                        >
                            Réinitialiser la session
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};