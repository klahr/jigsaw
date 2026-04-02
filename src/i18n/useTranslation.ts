import { createUseTranslation } from '@gr8rs/shared';
import { translations } from './translations';
import type { TranslationStrings } from './translations';
import { usePuzzleStore } from '../state/puzzleState';

export const useTranslation: () => TranslationStrings = createUseTranslation(
  () => usePuzzleStore((s) => s.language),
  translations,
);
