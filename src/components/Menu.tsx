import { useState, useEffect, useCallback } from 'react';
import { usePuzzleStore } from '../state/puzzleState.ts';
import { useTranslation } from '../i18n/useTranslation.ts';
import { languageFlags } from '../i18n/translations.ts';
import type { Language } from '../i18n/translations.ts';
import type { Theme } from '../state/puzzleState.ts';
import './Menu.css';

const THEMES: { value: Theme; key: 'classic' | 'dark' | 'neon' }[] = [
  { value: 'classic', key: 'classic' },
  { value: 'dark', key: 'dark' },
  { value: 'neon', key: 'neon' },
];

const LANGUAGES: Language[] = ['en', 'sv', 'es', 'de', 'fr'];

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
  const language = usePuzzleStore((s) => s.language);
  const phase = usePuzzleStore((s) => s.phase);
  const setTheme = usePuzzleStore((s) => s.setTheme);
  const setLanguage = usePuzzleStore((s) => s.setLanguage);
  const resetToSetup = usePuzzleStore((s) => s.resetToSetup);
  const t = useTranslation();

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
            <h2 className="menu-title">{t.settings}</h2>

            <div className="menu-section">
              <label className="menu-label">{t.theme}</label>
              <div className="theme-options">
                {THEMES.map((th) => (
                  <button
                    key={th.value}
                    className={`theme-btn ${theme === th.value ? 'active' : ''}`}
                    onClick={() => setTheme(th.value)}
                  >
                    {t[th.key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="menu-section">
              <label className="menu-label">{t.language}</label>
              <div className="theme-options">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    className={`theme-btn lang-btn ${language === lang ? 'active' : ''}`}
                    onClick={() => setLanguage(lang)}
                  >
                    {languageFlags[lang]}
                  </button>
                ))}
              </div>
            </div>

            <button className="menu-action" onClick={toggleFullscreen}>
              {isFullscreen ? t.exitFullscreen : t.fullscreen}
            </button>

            {phase !== 'setup' && (
              <button className="menu-action" onClick={() => { resetToSetup(); setOpen(false); }}>
                {t.newPuzzle}
              </button>
            )}

            <div className="menu-about">
              <p className="menu-about-text">{t.aboutText}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
