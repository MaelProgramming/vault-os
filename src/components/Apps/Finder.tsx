import { useEffect, useState } from 'react';
import { Folder, FileText, ChevronRight, ArrowLeft } from 'lucide-react';

export const FinderApp = () => {
    const [files, setFiles] = useState<string[]>([]);
    const [path, setPath] = useState('/home/mael');

    const loadDir = async (targetPath: string) => {
        const result = await (window as any).electron.readDir(targetPath);
        if (result.error) {
            console.error(result.error);
        } else {
            // ELITE FILTER: On cache le dossier du Vault et les trucs de config moches
            const filtered = result.filter((f: string) => !f.startsWith('.') || f === '.config');
            setFiles(filtered);
            setPath(targetPath);
        }
    };

    useEffect(() => { loadDir(path); }, []);

    const handleDoubleClick = (name: string) => {
        // Simple check: si pas de point, c'est un dossier (méthode rapide)
        if (!name.includes('.')) {
            loadDir(`${path}/${name}`);
        }
    };

    const goBack = () => {
        const parts = path.split('/');
        if (parts.length > 2) {
            parts.pop();
            loadDir(parts.join('/'));
        }
    };

    return (
        <div className="h-full flex flex-col bg-[#F5F5DC] text-[#1A1A1A] font-serif select-none">
            {/* Toolbar Elite */}
            <div className="h-10 border-b border-[#D4AF37]/20 flex items-center px-4 bg-white/30 text-[10px] uppercase tracking-widest gap-4">
                <button onClick={goBack} className="hover:text-[#D4AF37] transition-colors">
                    <ArrowLeft size={14} strokeWidth={1} />
                </button>
                <div className="flex items-center opacity-60">
                    <span>System</span>
                    <ChevronRight size={10} className="mx-2 opacity-30" />
                    <span className="truncate max-w-[200px]">{path.replace('/home/mael', '~')}</span>
                </div>
            </div>

            {/* Grille de fichiers */}
            <div className="flex-1 p-6 grid grid-cols-4 gap-8 overflow-auto content-start scrollbar-hide">
                {files.map((file) => (
                    <div
                        key={file}
                        onDoubleClick={() => handleDoubleClick(file)}
                        className="group flex flex-col items-center gap-2 cursor-pointer transition-transform active:scale-95"
                    >
                        <div className="w-16 h-16 bg-white/40 border border-[#D4AF37]/10 rounded-xl flex items-center justify-center shadow-sm group-hover:border-[#D4AF37]/50 group-hover:shadow-md transition-all duration-300">
                            {file.includes('.') ?
                                <FileText size={28} strokeWidth={1} className="text-[#D4AF37]/70" /> :
                                <Folder size={28} strokeWidth={1} className="text-[#D4AF37]" />
                            }
                        </div>
                        <span className="text-[10px] font-medium truncate w-full text-center px-2 opacity-70 group-hover:opacity-100 italic">
                            {file}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};