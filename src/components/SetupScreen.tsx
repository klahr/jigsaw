import { useCallback, useRef, useState } from 'react';
import { usePuzzleStore } from '../state/puzzleState.ts';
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
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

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
        <h1 className="setup-title">Jigsaw</h1>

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
              <p>Drop image or tap to browse</p>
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
            <label className="grid-label">Difficulty</label>
            <div className="grid-options">
              {GRID_OPTIONS.map((n) => (
                <button
                  key={n}
                  className={`grid-btn ${gridSize === n ? 'active' : ''}`}
                  onClick={() => setGridSize(n)}
                >
                  {['Easy', 'Medium', 'Hard', 'Expert'][n - 3]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-selector">
            <label className="grid-label">Rotation</label>
            <div className="grid-options">
              <button
                className={`grid-btn ${!enableRotation ? 'active' : ''}`}
                onClick={() => setEnableRotation(false)}
              >
                Off
              </button>
              <button
                className={`grid-btn ${enableRotation ? 'active' : ''}`}
                onClick={() => setEnableRotation(true)}
              >
                On
              </button>
            </div>
          </div>

          <button
            className="start-btn"
            disabled={!imageDataUrl}
            onClick={startPuzzle}
          >
            Start Puzzle
          </button>
        </div>
      </div>
    </div>
  );
}
