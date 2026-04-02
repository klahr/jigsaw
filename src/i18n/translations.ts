import type { Language, SharedTranslationStrings } from '@gr8rs/shared';

export interface TranslationStrings extends SharedTranslationStrings {
  // Setup
  title: string;
  dropImage: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  expert: string;
  rotation: string;
  startPuzzle: string;
  continuePuzzles: string;
  playAgain: string;

  // Game
  puzzleComplete: string;
  time: string;
  moves: string;
  pieces: string;
  newPuzzle: string;

  // Menu (app-specific)
  aboutText: string;
}

const en: TranslationStrings = {
  title: 'Jigsaw',
  dropImage: 'Drop image or tap to browse',
  difficulty: 'Difficulty',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
  rotation: 'Rotation',
  on: 'On',
  off: 'Off',
  startPuzzle: 'Start Puzzle',
  continuePuzzles: 'Continue',
  playAgain: 'Play again',

  puzzleComplete: 'Puzzle Complete!',
  time: 'Time',
  moves: 'Moves',
  pieces: 'Pieces',
  newPuzzle: 'New Puzzle',

  settings: 'Settings',
  theme: 'Theme',
  language: 'Language',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit Fullscreen',
  themeClassic: 'Classic',
  themeDark: 'Dark',
  themeNeon: 'Neon',
  about: 'About',
  aboutText: 'Jigsaw \u2014 upload any image and solve the puzzle.',
};

const sv: TranslationStrings = {
  title: 'Pussel',
  dropImage: 'Sl\u00e4pp en bild eller tryck f\u00f6r att bl\u00e4ddra',
  difficulty: 'Sv\u00e5righet',
  easy: 'L\u00e4tt',
  medium: 'Medel',
  hard: 'Sv\u00e5r',
  expert: 'Expert',
  rotation: 'Rotation',
  on: 'P\u00e5',
  off: 'Av',
  startPuzzle: 'Starta pussel',
  continuePuzzles: 'Forts\u00e4tt',
  playAgain: 'Spela igen',

  puzzleComplete: 'Pussel klart!',
  time: 'Tid',
  moves: 'Drag',
  pieces: 'Bitar',
  newPuzzle: 'Nytt pussel',

  settings: 'Inst\u00e4llningar',
  theme: 'Tema',
  language: 'Spr\u00e5k',
  fullscreen: 'Helsk\u00e4rm',
  exitFullscreen: 'St\u00e4ng helsk\u00e4rm',
  themeClassic: 'Klassisk',
  themeDark: 'M\u00f6rk',
  themeNeon: 'Neon',
  about: 'Om',
  aboutText: 'Pussel \u2014 ladda upp en bild och l\u00e4gg pusslet.',
};

const es: TranslationStrings = {
  title: 'Rompecabezas',
  dropImage: 'Suelta una imagen o toca para buscar',
  difficulty: 'Dificultad',
  easy: 'F\u00e1cil',
  medium: 'Medio',
  hard: 'Dif\u00edcil',
  expert: 'Experto',
  rotation: 'Rotaci\u00f3n',
  on: 'S\u00ed',
  off: 'No',
  startPuzzle: 'Iniciar puzzle',
  continuePuzzles: 'Continuar',
  playAgain: 'Jugar de nuevo',

  puzzleComplete: '\u00a1Puzzle completado!',
  time: 'Tiempo',
  moves: 'Movimientos',
  pieces: 'Piezas',
  newPuzzle: 'Nuevo puzzle',

  settings: 'Ajustes',
  theme: 'Tema',
  language: 'Idioma',
  fullscreen: 'Pantalla completa',
  exitFullscreen: 'Salir de pantalla completa',
  themeClassic: 'Cl\u00e1sico',
  themeDark: 'Oscuro',
  themeNeon: 'Ne\u00f3n',
  about: 'Acerca de',
  aboutText: 'Rompecabezas \u2014 sube cualquier imagen y resuelve el puzzle.',
};

const de: TranslationStrings = {
  title: 'Puzzle',
  dropImage: 'Bild ablegen oder tippen zum Durchsuchen',
  difficulty: 'Schwierigkeit',
  easy: 'Leicht',
  medium: 'Mittel',
  hard: 'Schwer',
  expert: 'Experte',
  rotation: 'Drehung',
  on: 'An',
  off: 'Aus',
  startPuzzle: 'Puzzle starten',
  continuePuzzles: 'Fortsetzen',
  playAgain: 'Nochmal spielen',

  puzzleComplete: 'Puzzle fertig!',
  time: 'Zeit',
  moves: 'Z\u00fcge',
  pieces: 'Teile',
  newPuzzle: 'Neues Puzzle',

  settings: 'Einstellungen',
  theme: 'Design',
  language: 'Sprache',
  fullscreen: 'Vollbild',
  exitFullscreen: 'Vollbild beenden',
  themeClassic: 'Klassisch',
  themeDark: 'Dunkel',
  themeNeon: 'Neon',
  about: '\u00dcber',
  aboutText: 'Puzzle \u2014 lade ein Bild hoch und l\u00f6se das Puzzle.',
};

const fr: TranslationStrings = {
  title: 'Puzzle',
  dropImage: 'D\u00e9posez une image ou appuyez pour parcourir',
  difficulty: 'Difficult\u00e9',
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Difficile',
  expert: 'Expert',
  rotation: 'Rotation',
  on: 'Oui',
  off: 'Non',
  startPuzzle: 'Commencer le puzzle',
  continuePuzzles: 'Continuer',
  playAgain: 'Rejouer',

  puzzleComplete: 'Puzzle termin\u00e9 !',
  time: 'Temps',
  moves: 'Coups',
  pieces: 'Pi\u00e8ces',
  newPuzzle: 'Nouveau puzzle',

  settings: 'Param\u00e8tres',
  theme: 'Th\u00e8me',
  language: 'Langue',
  fullscreen: 'Plein \u00e9cran',
  exitFullscreen: 'Quitter le plein \u00e9cran',
  themeClassic: 'Classique',
  themeDark: 'Sombre',
  themeNeon: 'N\u00e9on',
  about: '\u00c0 propos',
  aboutText: 'Puzzle \u2014 t\u00e9l\u00e9chargez une image et r\u00e9solvez le puzzle.',
};

export const translations: Record<Language, TranslationStrings> = { en, sv, es, de, fr };
