import { usePuzzleStore } from '../state/puzzleState.ts';
import './WinOverlay.css';

export function WinOverlay() {
  const startTime = usePuzzleStore((s) => s.startTime);
  const endTime = usePuzzleStore((s) => s.endTime);
  const moveCount = usePuzzleStore((s) => s.moveCount);
  const gridSize = usePuzzleStore((s) => s.gridSize);
  const resetToSetup = usePuzzleStore((s) => s.resetToSetup);

  const elapsed = Math.floor((endTime - startTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="win-overlay">
      <div className="win-card">
        <div className="win-icon">&#10003;</div>
        <h2 className="win-title">Puzzle Complete!</h2>
        <div className="win-stats">
          <div className="win-stat">
            <span className="win-stat-value">{timeStr}</span>
            <span className="win-stat-label">Time</span>
          </div>
          <div className="win-stat">
            <span className="win-stat-value">{moveCount}</span>
            <span className="win-stat-label">Moves</span>
          </div>
          <div className="win-stat">
            <span className="win-stat-value">{gridSize * gridSize}</span>
            <span className="win-stat-label">Pieces</span>
          </div>
        </div>
        <button className="win-btn" onClick={resetToSetup}>
          New Puzzle
        </button>
      </div>
    </div>
  );
}
