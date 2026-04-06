import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { Dock } from './components/Shell/Dock'
import { Window } from './components/Desktop/Window';
import { useOS } from './store/useOS';

function App() {
  const { windows } = useOS();

  const handlePowerOff = () => {

    window.electron.quit()
  };

  return (
    <div className="h-screen w-screen bg-[#F5F5DC] overflow-hidden flex flex-col font-serif select-none">

      {/* Top Bar avec zone de Drag */}
      <nav className="top-bar-drag h-8 bg-[#1A1A1A]/90 backdrop-blur-md flex justify-between items-center px-4 text-[#D4AF37] text-xs border-b border-[#D4AF37]/20 cursor-default">
        <div className="flex gap-4 no-drag">
          <span className="font-bold tracking-widest uppercase">The Vault OS</span>
          <span className="opacity-60">Finder</span>
        </div>

        <div className="flex items-center gap-4 no-drag">
          <div className="flex items-center gap-2">
            <Clock size={12} />
            <span>20:45</span>
          </div>
          {/* Le bouton Power Off discret */}
          <button
            onClick={handlePowerOff}
            className="hover:text-red-500 transition-colors font-bold ml-2"
          >
            ✕
          </button>
        </div>
      </nav>

      {/* Desktop Area */}
      <main className="flex-1 relative">
        {windows.map(win => (
          <Window key={win.id} win={win} />
        ))}
      </main>

      <Dock />
    </div>
  );
}

export default App;