import type { Edges, EdgeShape, EdgeShapes } from './jigsawPath.ts';
import { buildPiecePath, buildScaledPath, randomEdgeShape } from './jigsawPath.ts';

export interface PieceData {
  id: number;
  row: number;
  col: number;
  edges: Edges;
  path: string;
  scaledPath: string;
  correctX: number;
  correctY: number;
  x: number;
  y: number;
  rotation: number;  // 0, 90, 180, 270
  moveOrder: number; // higher = more recently moved
  groupId: number;   // pieces with same groupId move together
  inTray: boolean;   // still in the tray (not dragged onto board)
  placed: boolean;
}

function makeRand(seed: number) {
  let s = seed | 0 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generate all pieces for a grid of rows x cols.
 * Adjacent pieces share the same edge shape so they interlock perfectly.
 */
export function generatePieces(
  rows: number,
  cols: number,
  cellSize: number,
  boardWidth: number,
  boardHeight: number,
  enableRotation: boolean = false,
): PieceData[] {
  const rand = makeRand(rows * 1000 + cols * 7 + 42);

  // Pre-compute edge directions AND shapes.
  // Horizontal edges: between row i and row i+1 → (rows-1) x cols
  const hDir: (1 | -1)[][] = [];
  const hShape: EdgeShape[][] = [];
  for (let i = 0; i < rows - 1; i++) {
    hDir[i] = [];
    hShape[i] = [];
    for (let j = 0; j < cols; j++) {
      hDir[i][j] = rand() < 0.5 ? 1 : -1;
      hShape[i][j] = randomEdgeShape(rand);
    }
  }

  // Vertical edges: between col j and col j+1 → rows x (cols-1)
  const vDir: (1 | -1)[][] = [];
  const vShape: EdgeShape[][] = [];
  for (let i = 0; i < rows; i++) {
    vDir[i] = [];
    vShape[i] = [];
    for (let j = 0; j < cols - 1; j++) {
      vDir[i][j] = rand() < 0.5 ? 1 : -1;
      vShape[i][j] = randomEdgeShape(rand);
    }
  }

  const noShape: EdgeShape = { seed: 0.5 };
  const pieces: PieceData[] = [];
  let id = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Direction: border=0, otherwise the piece on the "positive" side gets
      // the original direction, the other side gets negated
      const topDir = row === 0 ? 0 : (-hDir[row - 1][col] as -1 | 0 | 1);
      const bottomDir = row === rows - 1 ? 0 : (hDir[row][col] as -1 | 0 | 1);
      const leftDir = col === 0 ? 0 : (-vDir[row][col - 1] as -1 | 0 | 1);
      const rightDir = col === cols - 1 ? 0 : (vDir[row][col] as -1 | 0 | 1);

      // Shape: shared with adjacent piece. Bottom and left edges traverse
      // in reverse, so flip seed for matching.
      const topShape = row === 0 ? noShape : hShape[row - 1][col];
      const bottomShape = row === rows - 1 ? noShape : { seed: 1 - hShape[row][col].seed };
      const leftShape = col === 0 ? noShape : { seed: 1 - vShape[row][col - 1].seed };
      const rightShape = col === cols - 1 ? noShape : vShape[row][col];

      const edges: Edges = [topDir, rightDir, bottomDir, leftDir];
      const shapes: EdgeShapes = [topShape, rightShape, bottomShape, leftShape];
      const path = buildPiecePath(edges, shapes);
      const overflow = cellSize * 0.3;
      const scaledPath = buildScaledPath(edges, shapes, cellSize, overflow);

      const correctX = col * cellSize;
      const correctY = row * cellSize;

      const trayTop = boardHeight + 10;
      const trayHeight = Math.max(boardHeight, boardWidth) * 0.55 - 20;
      const scatterX = cellSize * 0.3 + rand() * (boardWidth - cellSize * 1.2);
      const scatterY = trayTop + rand() * (trayHeight - cellSize);

      pieces.push({
        id: id++,
        row,
        col,
        edges,
        path,
        scaledPath,
        correctX,
        correctY,
        x: scatterX,
        y: scatterY,
        rotation: enableRotation ? [0, 90, 180, 270][Math.floor(rand() * 4)] : 0,
        moveOrder: 0,
        groupId: id,  // each piece starts as its own group
        inTray: true,
        placed: false,
      });
    }
  }

  // Shuffle order for the tray
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }

  return pieces;
}
