import { useEffect, useState } from 'react';
import { usePuzzleStore } from './state/puzzleState.ts';
import { SetupScreen } from './components/SetupScreen.tsx';
import { PuzzleBoard } from './components/PuzzleBoard.tsx';
import { Menu } from './components/Menu.tsx';
import { WinOverlay } from './components/WinOverlay.tsx';
import './App.css';

export function App() {
  const phase = usePuzzleStore((s) => s.phase);
  const theme = usePuzzleStore((s) => s.theme);
  const [showWin, setShowWin] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (phase === 'finished') {
      setShowWin(false);
      const timer = setTimeout(() => setShowWin(true), 3000);
      return () => clearTimeout(timer);
    }
    setShowWin(false);
  }, [phase]);

  return (
    <div className="app">
      <Menu />

      {phase === 'setup' && <SetupScreen />}

      {(phase === 'playing' || phase === 'finished') && (
        <div className="game-layout">
          <PuzzleBoard />
          {phase === 'finished' && showWin && <WinOverlay />}
        </div>
      )}
    </div>
  );
}
