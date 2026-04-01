import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PieceData } from '../puzzle/generatePieces.ts';
import { generatePieces } from '../puzzle/generatePieces.ts';

export type Phase = 'setup' | 'playing' | 'finished';
export type Theme = 'classic' | 'dark' | 'neon';

interface PuzzleState {
  phase: Phase;
  theme: Theme;
  enableRotation: boolean;
  imageDataUrl: string | null;
  imageWidth: number;
  imageHeight: number;
  gridSize: number;
  cols: number;
  rows: number;
  pieces: PieceData[];
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  moveCount: number;
  lastMovedId: number;
  startTime: number;
  endTime: number;

  setTheme: (theme: Theme) => void;
  setEnableRotation: (v: boolean) => void;
  setImage: (dataUrl: string, width: number, height: number) => void;
  setGridSize: (size: number) => void;
  startPuzzle: () => void;
  movePiece: (id: number, x: number, y: number) => void;
  rotatePiece: (id: number) => void;
  snapPiece: (id: number) => void;
  resetToSetup: () => void;
  shuffleUnplaced: () => void;
}

/** Max dimension for the board's longer side */
const MAX_BOARD = 500;

/** Compute rows & cols so pieces stay square, matching the image aspect ratio */
function computeGrid(gridSize: number, imgW: number, imgH: number) {
  const aspect = imgW / imgH;
  let cols: number;
  let rows: number;
  if (aspect >= 1) {
    // Landscape or square
    cols = Math.round(gridSize * aspect);
    rows = gridSize;
  } else {
    // Portrait
    cols = gridSize;
    rows = Math.round(gridSize / aspect);
  }
  cols = Math.max(2, cols);
  rows = Math.max(2, rows);

  // Board dimensions — fit within MAX_BOARD
  const cellSize = Math.min(MAX_BOARD / cols, MAX_BOARD / rows);
  const boardWidth = cols * cellSize;
  const boardHeight = rows * cellSize;

  return { cols, rows, cellSize, boardWidth, boardHeight };
}

export const usePuzzleStore = create<PuzzleState>()(
  persist(
    (set, get) => ({
      phase: 'setup',
      theme: 'classic',
      enableRotation: false,
      imageDataUrl: null,
      imageWidth: 0,
      imageHeight: 0,
      gridSize: 4,
      cols: 4,
      rows: 4,
      pieces: [],
      cellSize: 0,
      boardWidth: MAX_BOARD,
      boardHeight: MAX_BOARD,
      moveCount: 0,
      lastMovedId: -1,
      startTime: 0,
      endTime: 0,

      setTheme: (theme) => {
        set({ theme });
        document.documentElement.setAttribute('data-theme', theme);
      },

      setEnableRotation: (v) => set({ enableRotation: v }),

      setImage: (dataUrl, width, height) => set({ imageDataUrl: dataUrl, imageWidth: width, imageHeight: height }),

      setGridSize: (size) => set({ gridSize: size }),

      startPuzzle: () => {
        const { gridSize, imageWidth, imageHeight, enableRotation } = get();
        const { cols, rows, cellSize, boardWidth, boardHeight } = computeGrid(gridSize, imageWidth, imageHeight);
        const pieces = generatePieces(rows, cols, cellSize, boardWidth, boardHeight, enableRotation);
        set({
          phase: 'playing',
          pieces,
          cols,
          rows,
          cellSize,
          boardWidth,
          boardHeight,
          moveCount: 0,
          startTime: Date.now(),
          endTime: 0,
        });
      },

      movePiece: (id, x, y) => {
        set((state) => {
          const order = state.moveCount + 1;
          return {
            pieces: state.pieces.map((p) =>
              p.id === id && !p.placed ? { ...p, x, y, moveOrder: order } : p
            ),
            moveCount: order,
            lastMovedId: id,
          };
        });
      },

      rotatePiece: (id) => {
        set((state) => {
          const order = state.moveCount + 1;
          return {
            pieces: state.pieces.map((p) =>
              p.id === id && !p.placed ? { ...p, rotation: p.rotation + 90, moveOrder: order } : p
            ),
            moveCount: order,
            lastMovedId: id,
          };
        });
      },

      snapPiece: (id) => {
        set((state) => {
          const newPieces = state.pieces.map((p) =>
            p.id === id ? { ...p, x: p.correctX, y: p.correctY, placed: true } : p
          );
          const allPlaced = newPieces.every((p) => p.placed);
          return {
            pieces: newPieces,
            phase: allPlaced ? 'finished' : state.phase,
            endTime: allPlaced ? Date.now() : state.endTime,
          };
        });
      },

      resetToSetup: () => set({
        phase: 'setup',
        pieces: [],
        moveCount: 0,
        startTime: 0,
        endTime: 0,
      }),

      shuffleUnplaced: () => {
        const { boardWidth, boardHeight, cellSize } = get();
        const trayTop = boardHeight + 10;
        const trayH = Math.max(boardHeight, boardWidth) * 0.55 - 20;
        set((state) => ({
          pieces: state.pieces.map((p) => {
            if (p.placed) return p;
            return {
              ...p,
              x: cellSize * 0.3 + Math.random() * (boardWidth - cellSize * 1.2),
              y: trayTop + Math.random() * (trayH - cellSize),
            };
          }),
        }));
      },
    }),
    {
      name: 'jigsaw-storage',
      partialize: (state) => ({
        theme: state.theme,
        gridSize: state.gridSize,
        enableRotation: state.enableRotation,
      }),
    },
  ),
);
