import { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export const TerminalApp = () => {
    const terminalRef = useRef<HTMLDivElement>(null);
    const xtermRef = useRef<Terminal | null>(null);

    useEffect(() => {
        if (!terminalRef.current) return;

        // Configuration look "Old Money"
        const term = new Terminal({
            cursorBlink: true,
            theme: {
                background: '#1A1A1A',
                foreground: '#D4AF37', // Doré
                cursor: '#D4AF37',
                selectionBackground: 'rgba(212, 175, 55, 0.3)',
            },
            fontFamily: '"Fira Code", monospace',
            fontSize: 13,
            allowProposedApi: true,
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);

        term.open(terminalRef.current);
        fitAddon.fit();

        // Connexion au Bridge Electron
        // On reçoit du Kernel -> On écrit dans xterm
        const unsubscribe = (window as any).electron.onTerminalData((data: string) => {
            term.write(data);
        });

        // On tape au clavier -> On envoie au Kernel
        term.onData((data) => {
            (window as any).electron.sendToTerminal(data);
        });

        xtermRef.current = term;

        return () => {
            term.dispose();
        };
    }, []);

    return (
        <div className="h-full bg-[#1A1A1A] p-2 overflow-hidden">
            <div ref={terminalRef} className="h-full w-full" />
        </div>
    );
};