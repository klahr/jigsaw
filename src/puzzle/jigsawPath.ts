/**
 * Generates SVG path data for a jigsaw puzzle piece.
 *
 * Each edge can be: 1 (tab outward), -1 (blank inward), or 0 (flat/border).
 * Edges are [top, right, bottom, left].
 *
 * The path is generated for a unit square (0,0)→(1,1).
 * Scale to actual pixel size when rendering.
 */

type Edge = -1 | 0 | 1;
export type Edges = [top: Edge, right: Edge, bottom: Edge, left: Edge];

function tabPath(
  x0: number, y0: number,
  x1: number, y1: number,
  direction: Edge,
): string {
  if (direction === 0) {
    return `L ${x1} ${y1}`;
  }

  const dx = x1 - x0;
  const dy = y1 - y0;
  // Perpendicular direction for the tab
  const px = -dy * direction;
  const py = dx * direction;

  const tabSize = 0.12;
  const neckWidth = 0.08;

  // Points along the edge
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;

  // Neck start
  const n1x = x0 + dx * (0.5 - neckWidth);
  const n1y = y0 + dy * (0.5 - neckWidth);
  // Neck end
  const n2x = x0 + dx * (0.5 + neckWidth);
  const n2y = y0 + dy * (0.5 + neckWidth);
  // Tab tip
  const tx = mx + px * tabSize * 2.5;
  const ty = my + py * tabSize * 2.5;

  // Control points for smooth bezier
  const c1x = n1x + px * tabSize * 0.2;
  const c1y = n1y + py * tabSize * 0.2;
  const c2x = n1x + px * tabSize * 1.8 - dx * 0.06;
  const c2y = n1y + py * tabSize * 1.8 - dy * 0.06;
  const c3x = n2x + px * tabSize * 1.8 + dx * 0.06;
  const c3y = n2y + py * tabSize * 1.8 + dy * 0.06;
  const c4x = n2x + px * tabSize * 0.2;
  const c4y = n2y + py * tabSize * 0.2;

  return [
    `L ${n1x} ${n1y}`,
    `C ${c1x} ${c1y} ${c2x} ${c2y} ${tx} ${ty}`,
    `C ${c3x} ${c3y} ${c4x} ${c4y} ${n2x} ${n2y}`,
    `L ${x1} ${y1}`,
  ].join(' ');
}

export function buildPiecePath(edges: Edges): string {
  const [top, right, bottom, left] = edges;
  const parts: string[] = ['M 0 0'];

  // Top edge: (0,0) → (1,0)
  parts.push(tabPath(0, 0, 1, 0, top));
  // Right edge: (1,0) → (1,1)
  parts.push(tabPath(1, 0, 1, 1, right));
  // Bottom edge: (1,1) → (0,1)
  parts.push(tabPath(1, 1, 0, 1, bottom));
  // Left edge: (0,1) → (0,0)
  parts.push(tabPath(0, 1, 0, 0, left));

  parts.push('Z');
  return parts.join(' ');
}

/** Build a path pre-scaled to pixel size with overflow offset baked in. */
export function buildScaledPath(edges: Edges, cellSize: number, overflow: number): string {
  const raw = buildPiecePath(edges);
  // Parse and transform each coordinate
  return raw.replace(/([MLCZ])\s*/g, '\n$1 ').trim().split('\n').map((segment) => {
    const cmd = segment[0];
    if (cmd === 'Z') return 'Z';
    const nums = segment.slice(1).trim().split(/\s+/).map(Number);
    const scaled = nums.map((n, i) => {
      const v = n * cellSize + overflow;
      return i % 2 === 0 ? v : v; // both x and y get same transform
    });
    return cmd + ' ' + scaled.map((v) => v.toFixed(2)).join(' ');
  }).join(' ');
}
