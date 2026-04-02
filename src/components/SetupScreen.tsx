import { useCallback, useRef, useState } from 'react';
import { usePuzzleStore } from '../state/puzzleState.ts';
import { useTranslation } from '../i18n/useTranslation.ts';
import './SetupScreen.css';

const GRID_OPTIONS = [3, 4, 5, 6];

export function SetupScreen() {
  const imageDataUrl = usePuzzleStore((s) => s.imageDataUrl);
  const gridSize = usePuzzleStore((s) => s.gridSize);
  const enableRotation = usePuzzleStore((s) => s.enableRotation);
  const setImage = usePuzzleStore((s) => s.setImage);
  const setGridSize = usePuzzleStore((s) => s.setGridSize);
  const setEnableRotation = usePuzzleStore((s) => s.setEnableRotation);
  const startPuzzle = usePuzzleStore((s) => s.startPuzzle);
  const history = usePuzzleStore((s) => s.history);
  const savedPuzzles = usePuzzleStore((s) => s.savedPuzzles);
  const replayPuzzle = usePuzzleStore((s) => s.replayPuzzle);
  const resumePuzzle = usePuzzleStore((s) => s.resumePuzzle);
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const t = useTranslation();

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        const dataUrl = e.target.result;
        const img = new Image();
        img.onload = () => setImage(dataUrl, img.naturalWidth, img.naturalHeight);
        img.src = dataUrl;
      }
    };
    reader.readAsDataURL(file);
  }, [setImage]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="setup">
      <div className="setup-card">
        <h1 className="setup-title">{t.title}</h1>

        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''} ${imageDataUrl ? 'has-image' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          {imageDataUrl ? (
            <img src={imageDataUrl} alt="Puzzle preview" className="upload-preview" />
          ) : (
            <div className="upload-prompt">
              <div className="upload-icon">+</div>
              <p>{t.dropImage}</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="visually-hidden"
          />
        </div>

        <div className="setup-controls">
          <div className="grid-selector">
            <label className="grid-label">{t.difficulty}</label>
            <div className="grid-options">
              {GRID_OPTIONS.map((n) => (
                <button
                  key={n}
                  className={`grid-btn ${gridSize === n ? 'active' : ''}`}
                  onClick={() => setGridSize(n)}
                >
                  {[t.easy, t.medium, t.hard, t.expert][n - 3]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-selector">
            <label className="grid-label">{t.rotation}</label>
            <div className="grid-options">
              <button
                className={`grid-btn ${!enableRotation ? 'active' : ''}`}
                onClick={() => setEnableRotation(false)}
              >
                {t.off}
              </button>
              <button
                className={`grid-btn ${enableRotation ? 'active' : ''}`}
                onClick={() => setEnableRotation(true)}
              >
                {t.on}
              </button>
            </div>
          </div>

          <button
            className="start-btn"
            disabled={!imageDataUrl}
            onClick={startPuzzle}
          >
            {t.startPuzzle}
          </button>
        </div>
      </div>

      {savedPuzzles.length > 0 && (
        <div className="setup-card history-card">
          <label className="grid-label">{t.continuePuzzles}</label>
          <div className="history-list">
            {savedPuzzles.map((entry) => {
              const placed = entry.pieces.filter((p) => p.placed).length;
              const pct = Math.round((placed / entry.pieces.length) * 100);
              return (
                <button
                  key={entry.id}
                  className="history-item saved-item"
                  onClick={() => resumePuzzle(entry)}
                >
                  <img src={entry.thumbnail} alt="" className="history-thumb" />
                  <span className="saved-progress">{pct}%</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="setup-card history-card">
          <label className="grid-label">{t.playAgain}</label>
          <div className="history-list">
            {history.map((entry) => (
              <button
                key={entry.id}
                className="history-item"
                onClick={() => replayPuzzle(entry)}
              >
                <img src={entry.thumbnail} alt="" className="history-thumb" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
