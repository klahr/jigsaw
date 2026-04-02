import { usePuzzleStore } from '../state/puzzleState.ts';
import { useTranslation } from '../i18n/useTranslation.ts';
import './WinOverlay.css';

export function WinOverlay() {
  const startTime = usePuzzleStore((s) => s.startTime);
  const endTime = usePuzzleStore((s) => s.endTime);
  const moveCount = usePuzzleStore((s) => s.moveCount);
  const pieces = usePuzzleStore((s) => s.pieces);
  const resetToSetup = usePuzzleStore((s) => s.resetToSetup);
  const t = useTranslation();

  const elapsed = Math.floor((endTime - startTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="win-overlay">
      <div className="win-card">
        <div className="win-icon">&#10003;</div>
        <h2 className="win-title">{t.puzzleComplete}</h2>
        <div className="win-stats">
          <div className="win-stat">
            <span className="win-stat-value">{timeStr}</span>
            <span className="win-stat-label">{t.time}</span>
          </div>
          <div className="win-stat">
            <span className="win-stat-value">{moveCount}</span>
            <span className="win-stat-label">{t.moves}</span>
          </div>
          <div className="win-stat">
            <span className="win-stat-value">{pieces.length}</span>
            <span className="win-stat-label">{t.pieces}</span>
          </div>
        </div>
        <button className="win-btn" onClick={resetToSetup}>
          {t.newPuzzle}
        </button>
      </div>
    </div>
  );
}
