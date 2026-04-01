type Edge = -1 | 0 | 1;
export type Edges = [top: Edge, right: Edge, bottom: Edge, left: Edge];

export interface EdgeShape {
  seed: number;  // 0-1, shifts tab position slightly
}

export function randomEdgeShape(rand: () => number): EdgeShape {
  return { seed: rand() };
}

/**
 * Classic jigsaw tab. Defined as a sequence of points relative to the edge,
 * using well-tuned coordinates that produce a round knob shape.
 *
 * Edge goes from (x0,y0) to (x1,y1).
 * `d` along edge, `p` perpendicular to edge (positive = tab direction).
 */
function tabPath(
  x0: number, y0: number,
  x1: number, y1: number,
  dir: Edge,
  shape: EdgeShape,
): string {
  if (dir === 0) return `L ${x1} ${y1}`;

  // Edge direction and perpendicular
  const ex = x1 - x0;
  const ey = y1 - y0;
  const px = -ey * dir;
  const py = ex * dir;

  // Slight variation from seed
  const shift = (shape.seed - 0.5) * 0.04;

  // Helper: point at fraction `d` along edge + fraction `p` perpendicular
  const pt = (d: number, p: number) => ({
    x: x0 + ex * (d + shift) + px * p,
    y: y0 + ey * (d + shift) + py * p,
  });

  // The tab shape (fractions of edge length):
  //   Straight to 0.34
  //   Neck dips inward slightly (-0.015) then curves out
  //   Round knob centered at 0.5, radius ~0.12, peak at 0.24 out
  //   Mirror back
  const a = pt(0.34, 0);        // neck start
  const b = pt(0.34, -0.01);    // neck pinch (slight inward)
  const c = pt(0.30, -0.01);    // control: guides curve outward
  const d1 = pt(0.30, 0.09);    // start of bulge
  const e = pt(0.34, 0.22);     // control: left side of knob
  const f = pt(0.50, 0.24);     // top of knob
  const g = pt(0.66, 0.22);     // control: right side of knob
  const h = pt(0.70, 0.09);     // end of bulge
  const i = pt(0.70, -0.01);    // control: guides curve back
  const j = pt(0.66, -0.01);    // neck pinch
  const k = pt(0.66, 0);        // neck end

  return [
    `L ${a.x} ${a.y}`,
    `C ${b.x} ${b.y} ${c.x} ${c.y} ${d1.x} ${d1.y}`,
    `C ${e.x} ${e.y} ${f.x} ${f.y} ${f.x} ${f.y}`,
    `C ${f.x} ${f.y} ${g.x} ${g.y} ${h.x} ${h.y}`,
    `C ${i.x} ${i.y} ${j.x} ${j.y} ${k.x} ${k.y}`,
    `L ${x1} ${y1}`,
  ].join(' ');
}

export type EdgeShapes = [top: EdgeShape, right: EdgeShape, bottom: EdgeShape, left: EdgeShape];

export function buildPiecePath(edges: Edges, shapes: EdgeShapes): string {
  const [top, right, bottom, left] = edges;
  const r = 0.03; // corner radius as fraction of edge
  const parts: string[] = [
    `M ${r} 0`,
  ];
  // Top edge → top-right corner
  parts.push(tabPath(r, 0, 1 - r, 0, top, shapes[0]));
  parts.push(`Q 1 0 1 ${r}`);
  // Right edge → bottom-right corner
  parts.push(tabPath(1, r, 1, 1 - r, right, shapes[1]));
  parts.push(`Q 1 1 ${1 - r} 1`);
  // Bottom edge → bottom-left corner
  parts.push(tabPath(1 - r, 1, r, 1, bottom, shapes[2]));
  parts.push(`Q 0 1 0 ${1 - r}`);
  // Left edge → top-left corner
  parts.push(tabPath(0, 1 - r, 0, r, left, shapes[3]));
  parts.push(`Q 0 0 ${r} 0`);
  parts.push('Z');
  return parts.join(' ');
}

export function buildScaledPath(edges: Edges, shapes: EdgeShapes, cellSize: number, overflow: number): string {
  const raw = buildPiecePath(edges, shapes);
  return raw.replace(/([MLCQZ])\s*/g, '\n$1 ').trim().split('\n').map((segment) => {
    const cmd = segment[0];
    if (cmd === 'Z') return 'Z';
    const nums = segment.slice(1).trim().split(/\s+/).map(Number);
    const scaled = nums.map((n) => n * cellSize + overflow);
    return cmd + ' ' + scaled.map((v) => v.toFixed(2)).join(' ');
  }).join(' ');
}
