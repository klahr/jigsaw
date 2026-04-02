import { usePuzzleStore } from '../state/puzzleState.ts';
import { translations } from './translations.ts';
import type { TranslationStrings } from './translations.ts';

export function useTranslation(): TranslationStrings {
  const language = usePuzzleStore((s) => s.language);
  return translations[language];
}
