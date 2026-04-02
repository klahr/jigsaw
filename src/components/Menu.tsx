import { usePuzzleStore } from '../state/puzzleState';
import { useTranslation } from '../i18n/useTranslation';
import { Menu as SharedMenu } from '@gr8rs/shared';
import type { MenuAction } from '@gr8rs/shared';

export function Menu() {
  const t = useTranslation();
  const theme = usePuzzleStore((s) => s.theme);
  const language = usePuzzleStore((s) => s.language);
  const phase = usePuzzleStore((s) => s.phase);
  const setTheme = usePuzzleStore((s) => s.setTheme);
  const setLanguage = usePuzzleStore((s) => s.setLanguage);
  const resetToSetup = usePuzzleStore((s) => s.resetToSetup);

  const actions: MenuAction[] = [];
  if (phase !== 'setup') {
    actions.push({ label: t.newPuzzle, onClick: resetToSetup });
  }

  return (
    <SharedMenu
      theme={theme}
      language={language}
      onThemeChange={setTheme}
      onLanguageChange={setLanguage}
      t={t}
      actions={actions}
      aboutText={t.aboutText}
    />
  );
}
