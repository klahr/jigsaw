import type { Edges } from './jigsawPath.ts';
import { buildPiecePath, buildScaledPath } from './jigsawPath.ts';

export interface PieceData {
  id: number;
  row: number;
  col: number;
  edges: Edges;
  path: string;         // SVG path in unit coords (0-1 with tab overflow)
  scaledPath: string;   // pre-scaled path for CSS clip-path
  correctX: number;     // correct position on the board (px)
  correctY: number;
  x: number;            // current position (px)
  y: number;
  placed: boolean;
}

/**
 * Generate all pieces for a grid of rows x cols.
 * `cellSize` is the pixel size of each cell on the board.
 */
export function generatePieces(
  rows: number,
  cols: number,
  cellSize: number,
  boardWidth: number,
  boardHeight: number,
): PieceData[] {
  // Pre-compute edge directions.
  // Horizontal edges (between row i and row i+1): rows-1 x cols
  // Vertical edges (between col j and col j+1): rows x cols-1
  const hEdges: (1 | -1)[][] = [];
  for (let i = 0; i < rows - 1; i++) {
    hEdges[i] = [];
    for (let j = 0; j < cols; j++) {
      hEdges[i][j] = Math.random() < 0.5 ? 1 : -1;
    }
  }

  const vEdges: (1 | -1)[][] = [];
  for (let i = 0; i < rows; i++) {
    vEdges[i] = [];
    for (let j = 0; j < cols - 1; j++) {
      vEdges[i][j] = Math.random() < 0.5 ? 1 : -1;
    }
  }

  const pieces: PieceData[] = [];
  let id = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const top = row === 0 ? 0 : (-hEdges[row - 1][col] as -1 | 0 | 1);
      const bottom = row === rows - 1 ? 0 : (hEdges[row][col] as -1 | 0 | 1);
      const left = col === 0 ? 0 : (-vEdges[row][col - 1] as -1 | 0 | 1);
      const right = col === cols - 1 ? 0 : (vEdges[row][col] as -1 | 0 | 1);

      const edges: Edges = [top, right, bottom, left];
      const path = buildPiecePath(edges);
      const overflow = cellSize * 0.3;
      const scaledPath = buildScaledPath(edges, cellSize, overflow);

      const correctX = col * cellSize;
      const correctY = row * cellSize;

      // Scatter pieces in the tray area (below the board grid, within bounds)
      const trayTop = boardHeight + 10;
      const trayHeight = Math.max(boardHeight, boardWidth) * 0.55 - 20;
      const scatterX = cellSize * 0.3 + Math.random() * (boardWidth - cellSize * 1.2);
      const scatterY = trayTop + Math.random() * (trayHeight - cellSize);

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
        placed: false,
      });
    }
  }

  // Shuffle order for the tray
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }

  return pieces;
}
