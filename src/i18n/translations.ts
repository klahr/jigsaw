export type Language = 'en' | 'sv' | 'es' | 'de' | 'fr';

export interface TranslationStrings {
  // Setup
  title: string;
  dropImage: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  expert: string;
  rotation: string;
  on: string;
  off: string;
  startPuzzle: string;
  continuePuzzles: string;
  playAgain: string;

  // Game
  puzzleComplete: string;
  time: string;
  moves: string;
  pieces: string;
  newPuzzle: string;

  // Menu
  settings: string;
  theme: string;
  language: string;
  fullscreen: string;
  exitFullscreen: string;
  classic: string;
  dark: string;
  neon: string;
  about: string;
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
  classic: 'Classic',
  dark: 'Dark',
  neon: 'Neon',
  about: 'About',
  aboutText: 'Jigsaw — upload any image and solve the puzzle.',
};

const sv: TranslationStrings = {
  title: 'Pussel',
  dropImage: 'Släpp en bild eller tryck för att bläddra',
  difficulty: 'Svårighet',
  easy: 'Lätt',
  medium: 'Medel',
  hard: 'Svår',
  expert: 'Expert',
  rotation: 'Rotation',
  on: 'På',
  off: 'Av',
  startPuzzle: 'Starta pussel',
  continuePuzzles: 'Fortsätt',
  playAgain: 'Spela igen',

  puzzleComplete: 'Pussel klart!',
  time: 'Tid',
  moves: 'Drag',
  pieces: 'Bitar',
  newPuzzle: 'Nytt pussel',

  settings: 'Inställningar',
  theme: 'Tema',
  language: 'Språk',
  fullscreen: 'Helskärm',
  exitFullscreen: 'Stäng helskärm',
  classic: 'Klassisk',
  dark: 'Mörk',
  neon: 'Neon',
  about: 'Om',
  aboutText: 'Pussel — ladda upp en bild och lägg pusslet.',
};

const es: TranslationStrings = {
  title: 'Rompecabezas',
  dropImage: 'Suelta una imagen o toca para buscar',
  difficulty: 'Dificultad',
  easy: 'Fácil',
  medium: 'Medio',
  hard: 'Difícil',
  expert: 'Experto',
  rotation: 'Rotación',
  on: 'Sí',
  off: 'No',
  startPuzzle: 'Iniciar puzzle',
  continuePuzzles: 'Continuar',
  playAgain: 'Jugar de nuevo',

  puzzleComplete: '¡Puzzle completado!',
  time: 'Tiempo',
  moves: 'Movimientos',
  pieces: 'Piezas',
  newPuzzle: 'Nuevo puzzle',

  settings: 'Ajustes',
  theme: 'Tema',
  language: 'Idioma',
  fullscreen: 'Pantalla completa',
  exitFullscreen: 'Salir de pantalla completa',
  classic: 'Clásico',
  dark: 'Oscuro',
  neon: 'Neón',
  about: 'Acerca de',
  aboutText: 'Rompecabezas — sube cualquier imagen y resuelve el puzzle.',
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
  moves: 'Züge',
  pieces: 'Teile',
  newPuzzle: 'Neues Puzzle',

  settings: 'Einstellungen',
  theme: 'Design',
  language: 'Sprache',
  fullscreen: 'Vollbild',
  exitFullscreen: 'Vollbild beenden',
  classic: 'Klassisch',
  dark: 'Dunkel',
  neon: 'Neon',
  about: 'Über',
  aboutText: 'Puzzle — lade ein Bild hoch und löse das Puzzle.',
};

const fr: TranslationStrings = {
  title: 'Puzzle',
  dropImage: 'Déposez une image ou appuyez pour parcourir',
  difficulty: 'Difficulté',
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

  puzzleComplete: 'Puzzle terminé !',
  time: 'Temps',
  moves: 'Coups',
  pieces: 'Pièces',
  newPuzzle: 'Nouveau puzzle',

  settings: 'Paramètres',
  theme: 'Thème',
  language: 'Langue',
  fullscreen: 'Plein écran',
  exitFullscreen: 'Quitter le plein écran',
  classic: 'Classique',
  dark: 'Sombre',
  neon: 'Néon',
  about: 'À propos',
  aboutText: 'Puzzle — téléchargez une image et résolvez le puzzle.',
};

export const translations: Record<Language, TranslationStrings> = { en, sv, es, de, fr };

export const languageFlags: Record<Language, string> = {
  en: '\u{1F1EC}\u{1F1E7}',
  sv: '\u{1F1F8}\u{1F1EA}',
  es: '\u{1F1EA}\u{1F1F8}',
  de: '\u{1F1E9}\u{1F1EA}',
  fr: '\u{1F1EB}\u{1F1F7}',
};
