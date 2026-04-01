import { useEffect } from 'react';
import { usePuzzleStore } from './state/puzzleState.ts';
import { SetupScreen } from './components/SetupScreen.tsx';
import { PuzzleBoard } from './components/PuzzleBoard.tsx';
import { Toolbar } from './components/Toolbar.tsx';
import { Menu } from './components/Menu.tsx';
import { WinOverlay } from './components/WinOverlay.tsx';
import './App.css';

export function App() {
  const phase = usePuzzleStore((s) => s.phase);
  const theme = usePuzzleStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app">
      <Menu />

      {phase === 'setup' && <SetupScreen />}

      {(phase === 'playing' || phase === 'finished') && (
        <div className="game-layout">
          <Toolbar />
          <PuzzleBoard />
          {phase === 'finished' && <WinOverlay />}
        </div>
      )}
    </div>
  );
}
