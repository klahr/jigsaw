import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PieceData } from '../puzzle/generatePieces.ts';
import { generatePieces } from '../puzzle/generatePieces.ts';
import type { Language } from '../i18n/translations.ts';

export type Phase = 'setup' | 'playing' | 'finished';
export type Theme = 'classic' | 'dark' | 'neon';

export interface PuzzleHistory {
  id: number;
  thumbnail: string;
  imageDataUrl: string;
  imageWidth: number;
  imageHeight: number;
  gridSize: number;
  enableRotation: boolean;
  date: number;
  time: number;       // seconds to complete
  pieces: number;
}

export interface SavedPuzzle {
  id: number;
  thumbnail: string;
  imageDataUrl: string;
  imageWidth: number;
  imageHeight: number;
  gridSize: number;
  enableRotation: boolean;
  cols: number;
  rows: number;
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  pieces: PieceData[];
  moveCount: number;
  startTime: number;
  elapsed: number;    // seconds spent so far
  date: number;
}

interface PuzzleState {
  phase: Phase;
  theme: Theme;
  language: Language;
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
  history: PuzzleHistory[];
  savedPuzzles: SavedPuzzle[];

  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
  setEnableRotation: (v: boolean) => void;
  setImage: (dataUrl: string, width: number, height: number) => void;
  setGridSize: (size: number) => void;
  startPuzzle: () => void;
  moveGroup: (id: number, dx: number, dy: number) => void;
  rotatePiece: (id: number) => void;
  tryMerge: (id: number) => void;
  snapPiece: (id: number) => void;
  returnToTray: (id: number) => void;
  replayPuzzle: (entry: PuzzleHistory) => void;
  resumePuzzle: (entry: SavedPuzzle) => void;
  deleteSaved: (id: number) => void;
  resetToSetup: () => void;
}

const MAX_BOARD = 500;
const MERGE_THRESHOLD = 0.3; // fraction of cellSize

function computeGrid(gridSize: number, imgW: number, imgH: number) {
  const aspect = imgW / imgH;
  let cols: number;
  let rows: number;
  if (aspect >= 1) {
    cols = Math.round(gridSize * aspect);
    rows = gridSize;
  } else {
    cols = gridSize;
    rows = Math.round(gridSize / aspect);
  }
  cols = Math.max(2, cols);
  rows = Math.max(2, rows);
  const cellSize = Math.min(MAX_BOARD / cols, MAX_BOARD / rows);
  const boardWidth = cols * cellSize;
  const boardHeight = rows * cellSize;
  return { cols, rows, cellSize, boardWidth, boardHeight };
}

/** Find all pieces in the same group */
function getGroup(pieces: PieceData[], groupId: number): PieceData[] {
  return pieces.filter((p) => p.groupId === groupId);
}

/**
 * After dropping a piece/group, check if any piece in the group
 * is adjacent to a piece in another group at the correct relative offset.
 * If so, merge the groups by snapping the other group to match.
 */
function mergeAdjacentGroups(pieces: PieceData[], triggerId: number, cellSize: number): PieceData[] {
  const trigger = pieces.find((p) => p.id === triggerId);
  if (!trigger) return pieces;

  let result = [...pieces.map((p) => ({ ...p }))];
  let changed = true;

  // Keep merging until no more merges happen (chain reaction)
  while (changed) {
    changed = false;
    const triggerGroup = getGroup(result, result.find((p) => p.id === triggerId)!.groupId);
    const threshold = cellSize * MERGE_THRESHOLD;

    for (const gp of triggerGroup) {
      if (gp.inTray || gp.placed) continue;
      const neighbors = [
        { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
        { dr: 0, dc: -1 }, { dr: 0, dc: 1 },
      ];

      for (const { dr, dc } of neighbors) {
        const nr = gp.row + dr;
        const nc = gp.col + dc;
        const neighbor = result.find((p) => p.row === nr && p.col === nc);
        if (!neighbor || neighbor.groupId === gp.groupId || neighbor.inTray || neighbor.placed) continue;

        // Both must have same rotation for merge
        if (gp.rotation % 360 !== neighbor.rotation % 360) continue;

        // Expected offset — rotate based on shared rotation (CW)
        const rot = ((gp.rotation % 360) + 360) % 360;
        const rawDx = (neighbor.col - gp.col) * cellSize;
        const rawDy = (neighbor.row - gp.row) * cellSize;
        let expectedDx = rawDx;
        let expectedDy = rawDy;
        // Rotate the expected offset CW: (x,y) → (-y, x) for 90°
        if (rot === 90) {
          expectedDx = -rawDy;
          expectedDy = rawDx;
        } else if (rot === 180) {
          expectedDx = -rawDx;
          expectedDy = -rawDy;
        } else if (rot === 270) {
          expectedDx = rawDy;
          expectedDy = -rawDx;
        }

        // Actual offset
        const actualDx = neighbor.x - gp.x;
        const actualDy = neighbor.y - gp.y;

        if (Math.abs(actualDx - expectedDx) < threshold && Math.abs(actualDy - expectedDy) < threshold) {
          // Merge: snap the neighbor's group to align with trigger's group
          const oldGroupId = neighbor.groupId;
          const snapDx = gp.x + expectedDx - neighbor.x;
          const snapDy = gp.y + expectedDy - neighbor.y;
          const newGroupId = gp.groupId;

          for (const p of result) {
            if (p.groupId === oldGroupId) {
              p.groupId = newGroupId;
              p.x += snapDx;
              p.y += snapDy;
            }
          }
          changed = true;
          break; // restart the outer loop with updated group
        }
      }
      if (changed) break;
    }
  }

  // Check if entire group is now at correct positions → place them all
  const finalGroup = getGroup(result, result.find((p) => p.id === triggerId)!.groupId);
  const allCorrect = finalGroup.every((p) => {
    return p.rotation % 360 === 0
      && Math.abs(p.x - p.correctX) < cellSize * MERGE_THRESHOLD
      && Math.abs(p.y - p.correctY) < cellSize * MERGE_THRESHOLD;
  });

  if (allCorrect && finalGroup.length > 0) {
    const gid = finalGroup[0].groupId;
    result = result.map((p) =>
      p.groupId === gid ? { ...p, x: p.correctX, y: p.correctY, placed: true } : p
    );
  }

  return result;
}

function makeThumbnail(dataUrl: string, maxSize: number = 80): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(maxSize / img.width, maxSize / img.height);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.6));
    };
    img.src = dataUrl;
  });
}

export const usePuzzleStore = create<PuzzleState>()(
  persist(
    (set, get) => ({
      phase: 'setup',
      theme: 'classic',
      language: 'en',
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
      history: [],
      savedPuzzles: [],

      setTheme: (theme) => {
        set({ theme });
        document.documentElement.setAttribute('data-theme', theme);
      },

      setLanguage: (lang) => set({ language: lang }),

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
          lastMovedId: -1,
          startTime: Date.now(),
          endTime: 0,
        });
      },

      /** Move an entire group by delta */
      moveGroup: (id, dx, dy) => {
        set((state) => {
          const piece = state.pieces.find((p) => p.id === id);
          if (!piece) return state;
          const gid = piece.groupId;
          const order = state.moveCount + 1;
          return {
            pieces: state.pieces.map((p) =>
              p.groupId === gid && !p.placed
                ? { ...p, x: p.x + dx, y: p.y + dy, moveOrder: order, inTray: false }
                : p
            ),
            moveCount: order,
            lastMovedId: id,
          };
        });
      },

      rotatePiece: (id) => {
        set((state) => {
          const piece = state.pieces.find((p) => p.id === id);
          if (!piece || piece.placed) return state;
          const order = state.moveCount + 1;
          const gid = piece.groupId;
          const group = state.pieces.filter((p) => p.groupId === gid && !p.placed);

          if (group.length <= 1) {
            // Single piece — just rotate
            return {
              pieces: state.pieces.map((p) =>
                p.id === id ? { ...p, rotation: p.rotation + 90, moveOrder: order } : p
              ),
              moveCount: order,
              lastMovedId: id,
            };
          }

          // Group rotation: rotate all positions 90° CW around group center
          const half = state.cellSize / 2;
          const cx = group.reduce((s, p) => s + p.x + half, 0) / group.length;
          const cy = group.reduce((s, p) => s + p.y + half, 0) / group.length;

          return {
            pieces: state.pieces.map((p) => {
              if (p.groupId !== gid || p.placed) return p;
              // Rotate position 90° CW around center
              const px = p.x + half - cx;
              const py = p.y + half - cy;
              return {
                ...p,
                x: cx - py - half,
                y: cy + px - half,
                rotation: p.rotation + 90,
                moveOrder: order,
              };
            }),
            moveCount: order,
            lastMovedId: id,
          };
        });
      },

      /** Try merging with adjacent groups after drop */
      tryMerge: (id) => {
        const state = get();
        const newPieces = mergeAdjacentGroups(state.pieces, id, state.cellSize);
        const allPlaced = newPieces.every((p) => p.placed);
        const now = Date.now();
        set({
          pieces: newPieces,
          phase: allPlaced ? 'finished' : state.phase,
          endTime: allPlaced ? now : state.endTime,
        });

        // Save to history on completion
        if (allPlaced && state.imageDataUrl) {
          makeThumbnail(state.imageDataUrl).then((thumbnail) => {
            set((s) => ({
              history: [
                {
                  id: now,
                  thumbnail,
                  imageDataUrl: state.imageDataUrl!,
                  imageWidth: state.imageWidth,
                  imageHeight: state.imageHeight,
                  gridSize: state.gridSize,
                  enableRotation: state.enableRotation,
                  date: now,
                  time: Math.floor((now - state.startTime) / 1000),
                  pieces: newPieces.length,
                },
                ...s.history.slice(0, 19), // keep last 20
              ],
            }));
          });
        }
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

      returnToTray: (id) => {
        set((state) => ({
          pieces: state.pieces.map((p) =>
            p.id === id && !p.placed ? { ...p, inTray: true } : p
          ),
        }));
      },

      replayPuzzle: (entry) => {
        set({
          imageDataUrl: entry.imageDataUrl,
          imageWidth: entry.imageWidth,
          imageHeight: entry.imageHeight,
          gridSize: entry.gridSize,
          enableRotation: entry.enableRotation,
          phase: 'setup',
          pieces: [],
          moveCount: 0,
          startTime: 0,
          endTime: 0,
        });
      },

      resumePuzzle: (entry) => {
        set((state) => ({
          phase: 'playing',
          imageDataUrl: entry.imageDataUrl,
          imageWidth: entry.imageWidth,
          imageHeight: entry.imageHeight,
          gridSize: entry.gridSize,
          enableRotation: entry.enableRotation,
          cols: entry.cols,
          rows: entry.rows,
          cellSize: entry.cellSize,
          boardWidth: entry.boardWidth,
          boardHeight: entry.boardHeight,
          pieces: entry.pieces,
          moveCount: entry.moveCount,
          startTime: Date.now() - entry.elapsed * 1000,
          endTime: 0,
          savedPuzzles: state.savedPuzzles.filter((s) => s.id !== entry.id),
        }));
      },

      deleteSaved: (id) => {
        set((state) => ({
          savedPuzzles: state.savedPuzzles.filter((s) => s.id !== id),
        }));
      },

      resetToSetup: () => {
        const state = get();
        // Save current puzzle if in progress
        if (state.phase === 'playing' && state.pieces.length > 0 && state.imageDataUrl) {
          const placed = state.pieces.filter((p) => p.placed).length;
          // Only save if some progress was made but not finished
          if (placed > 0 && placed < state.pieces.length) {
            const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
            makeThumbnail(state.imageDataUrl).then((thumbnail) => {
              set((s) => ({
                savedPuzzles: [
                  {
                    id: Date.now(),
                    thumbnail,
                    imageDataUrl: state.imageDataUrl!,
                    imageWidth: state.imageWidth,
                    imageHeight: state.imageHeight,
                    gridSize: state.gridSize,
                    enableRotation: state.enableRotation,
                    cols: state.cols,
                    rows: state.rows,
                    cellSize: state.cellSize,
                    boardWidth: state.boardWidth,
                    boardHeight: state.boardHeight,
                    pieces: state.pieces,
                    moveCount: state.moveCount,
                    startTime: state.startTime,
                    elapsed,
                    date: Date.now(),
                  },
                  ...s.savedPuzzles.slice(0, 9), // keep max 10
                ],
              }));
            });
          }
        }
        set({
          phase: 'setup',
          pieces: [],
          moveCount: 0,
          startTime: 0,
          endTime: 0,
        });
      },

    }),
    {
      name: 'jigsaw-storage',
      // Save full game state for resume on reload
    },
  ),
);
