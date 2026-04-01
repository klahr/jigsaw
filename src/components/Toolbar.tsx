import { useEffect, useState } from 'react';
import { usePuzzleStore } from '../state/puzzleState.ts';
import './Toolbar.css';

export function Toolbar() {
  const phase = usePuzzleStore((s) => s.phase);
  const pieces = usePuzzleStore((s) => s.pieces);
  const startTime = usePuzzleStore((s) => s.startTime);
  const shuffleUnplaced = usePuzzleStore((s) => s.shuffleUnplaced);
  const imageDataUrl = usePuzzleStore((s) => s.imageDataUrl);
  const [showPreview, setShowPreview] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const placedCount = pieces.filter((p) => p.placed).length;
  const totalCount = pieces.length;

  useEffect(() => {
    if (phase !== 'playing' || !startTime) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, startTime]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <span className="toolbar-stat">{placedCount}/{totalCount}</span>
        <span className="toolbar-time">{timeStr}</span>
      </div>
      <div className="toolbar-right">
        <button
          className="toolbar-btn"
          onClick={() => setShowPreview(!showPreview)}
          title="Toggle preview"
        >
          {showPreview ? 'Hide' : 'Preview'}
        </button>
        <button
          className="toolbar-btn"
          onClick={shuffleUnplaced}
          title="Shuffle pieces"
        >
          Shuffle
        </button>
      </div>

      {showPreview && imageDataUrl && (
        <div className="preview-overlay" onClick={() => setShowPreview(false)}>
          <img src={imageDataUrl} alt="Reference" className="preview-image" />
        </div>
      )}
    </div>
  );
}
