import { useState, useEffect, useCallback } from 'react';
import { usePuzzleStore } from '../state/puzzleState.ts';
import type { Theme } from '../state/puzzleState.ts';
import './Menu.css';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'dark', label: 'Dark' },
  { value: 'neon', label: 'Neon' },
];

export function Menu() {
  const [open, setOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  }, []);

  const theme = usePuzzleStore((s) => s.theme);
  const phase = usePuzzleStore((s) => s.phase);
  const enableRotation = usePuzzleStore((s) => s.enableRotation);
  const setTheme = usePuzzleStore((s) => s.setTheme);
  const setEnableRotation = usePuzzleStore((s) => s.setEnableRotation);
  const resetToSetup = usePuzzleStore((s) => s.resetToSetup);

  return (
    <>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
        <span className="menu-bar" />
        <span className="menu-bar" />
        <span className="menu-bar" />
      </button>

      {open && (
        <div className="menu-overlay" onClick={() => setOpen(false)}>
          <div className="menu-panel" onClick={(e) => e.stopPropagation()}>
            <h2 className="menu-title">Settings</h2>

            <div className="menu-section">
              <label className="menu-label">Theme</label>
              <div className="theme-options">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    className={`theme-btn ${theme === t.value ? 'active' : ''}`}
                    onClick={() => setTheme(t.value)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="menu-section">
              <label className="menu-label">Rotation</label>
              <button
                className={`theme-btn ${enableRotation ? 'active' : ''}`}
                onClick={() => setEnableRotation(!enableRotation)}
                style={{ maxWidth: 100 }}
              >
                {enableRotation ? 'On' : 'Off'}
              </button>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                Tap a piece to rotate 90°
              </p>
            </div>

            <button className="menu-action" onClick={toggleFullscreen}>
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>

            {phase !== 'setup' && (
              <button className="menu-action" onClick={() => { resetToSetup(); setOpen(false); }}>
                New Puzzle
              </button>
            )}

            <div className="menu-about">
              <p className="menu-about-text">
                Jigsaw — upload any image and solve the puzzle.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
