import { useRef, useCallback, useEffect, useState, memo } from 'react';
import { usePuzzleStore } from '../state/puzzleState.ts';
import type { PieceData } from '../puzzle/generatePieces.ts';
import './PuzzleBoard.css';

const SNAP_THRESHOLD_RATIO = 0.35;

interface PieceProps {
  piece: PieceData;
  cellSize: number;
  overflow: number;
  pieceSize: number;
  boardWidth: number;
  boardHeight: number;
  imageDataUrl: string;
}

const Piece = memo(function Piece({ piece, cellSize, overflow, pieceSize, boardWidth, boardHeight, imageDataUrl }: PieceProps) {
  const rot = piece.rotation;
  return (
    <div
      data-piece-id={piece.id}
      className={`piece ${piece.placed ? 'piece-placed' : ''}`}
      style={{
        width: pieceSize,
        height: pieceSize,
        transform: `translate(${piece.x - overflow}px, ${piece.y - overflow}px) rotate(${rot}deg)`,
        zIndex: piece.placed ? 0 : piece.moveOrder + 1,
      }}
    >
      <div
        className="piece-image"
        style={{
          width: pieceSize,
          height: pieceSize,
          clipPath: `path('${piece.scaledPath}')`,
          backgroundImage: `url(${imageDataUrl})`,
          backgroundSize: `${boardWidth}px ${boardHeight}px`,
          backgroundPosition: `${-(piece.col * cellSize) + overflow}px ${-(piece.row * cellSize) + overflow}px`,
        }}
      />
      <svg
        className="piece-edge"
        width={pieceSize}
        height={pieceSize}
        viewBox={`0 0 ${pieceSize} ${pieceSize}`}
        style={{ clipPath: `path('${piece.scaledPath}')` }}
      >
        <path
          d={piece.scaledPath}
          fill="none"
          stroke="rgba(0,0,0,0.12)"
          strokeWidth="4"
        />
        <path
          d={piece.scaledPath}
          fill="none"
          stroke="rgba(0,0,0,0.05)"
          strokeWidth="12"
        />
      </svg>
    </div>
  );
});

export function PuzzleBoard() {
  const pieces = usePuzzleStore((s) => s.pieces);
  const cellSize = usePuzzleStore((s) => s.cellSize);
  const boardWidth = usePuzzleStore((s) => s.boardWidth);
  const boardHeight = usePuzzleStore((s) => s.boardHeight);
  const cols = usePuzzleStore((s) => s.cols);
  const rows = usePuzzleStore((s) => s.rows);
  const imageDataUrl = usePuzzleStore((s) => s.imageDataUrl);
  const boardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cssScale, setCssScale] = useState(1);

  const trayHeight = Math.max(boardHeight, boardWidth) * 0.55;
  const totalHeight = boardHeight + trayHeight;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const compute = () => {
      const rect = el.getBoundingClientRect();
      const availW = rect.width - 24;
      const availH = rect.height - 24;
      const s = Math.min(availW / boardWidth, availH / totalHeight, 1);
      setCssScale(s);
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(el);
    return () => observer.disconnect();
  }, [boardWidth, totalHeight]);

  const toBoard = useCallback((clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left) * (boardWidth / rect.width),
      y: (clientY - rect.top) * (totalHeight / rect.height),
    };
  }, [boardWidth, totalHeight]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const pieceEl = (e.target as HTMLElement).closest('[data-piece-id]') as HTMLElement | null;
    if (!pieceEl) return;
    const pieceId = Number(pieceEl.dataset.pieceId);
    const state = usePuzzleStore.getState();
    const piece = state.pieces.find((p) => p.id === pieceId);
    if (!piece || piece.placed) return;

    e.preventDefault();
    e.stopPropagation();

    const overflow = state.cellSize * 0.3;
    const board = toBoard(e.clientX, e.clientY);
    const liftX = -3;
    const liftY = -5;
    const offsetX = board.x - piece.x;
    const offsetY = board.y - piece.y;
    const rot = piece.rotation;

    let curX = piece.x;
    let curY = piece.y;
    let didMove = false;

    pieceEl.classList.add('piece-dragging');
    pieceEl.style.zIndex = '100';
    pieceEl.style.transform = `translate(${curX - overflow + liftX}px, ${curY - overflow + liftY}px) rotate(${rot}deg)`;

    const onMove = (ev: PointerEvent) => {
      if (!didMove) {
        const dx = Math.abs(ev.clientX - e.clientX);
        const dy = Math.abs(ev.clientY - e.clientY);
        if (dx + dy > 4) didMove = true;
        else return;
      }
      const b = toBoard(ev.clientX, ev.clientY);
      curX = b.x - offsetX;
      curY = b.y - offsetY;
      pieceEl.style.transform = `translate(${curX - overflow + liftX}px, ${curY - overflow + liftY}px) rotate(${rot}deg)`;
    };

    const onUp = () => {
      pieceEl.classList.remove('piece-dragging');

      const s = usePuzzleStore.getState();

      // Tap without moving = rotate 90°
      if (!didMove && s.enableRotation) {
        pieceEl.style.zIndex = '';
        const p = s.pieces.find((pp) => pp.id === pieceId)!;
        const newRot = p.rotation + 90;
        const snapThreshold = s.cellSize * SNAP_THRESHOLD_RATIO;
        const willBeCorrectRot = newRot % 360 === 0;
        const nearCorrectPos = Math.abs(p.x - p.correctX) < snapThreshold && Math.abs(p.y - p.correctY) < snapThreshold;

        if (willBeCorrectRot && nearCorrectPos) {
          pieceEl.style.transform = `translate(${p.correctX - overflow}px, ${p.correctY - overflow}px) rotate(${newRot}deg)`;
          s.rotatePiece(pieceId);
          setTimeout(() => s.snapPiece(pieceId), 150);
        } else {
          pieceEl.style.transform = `translate(${curX - overflow}px, ${curY - overflow}px) rotate(${newRot}deg)`;
          setTimeout(() => s.rotatePiece(pieceId), 150);
        }
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        return;
      }

      const snapThreshold = s.cellSize * SNAP_THRESHOLD_RATIO;
      const p = s.pieces.find((pp) => pp.id === pieceId)!;
      const finalX = curX;
      const finalY = curY;
      const isCorrectRotation = p.rotation % 360 === 0;

      if (isCorrectRotation && Math.abs(finalX - p.correctX) < snapThreshold && Math.abs(finalY - p.correctY) < snapThreshold) {
        pieceEl.style.zIndex = '';
        pieceEl.style.transform = `translate(${p.correctX - overflow}px, ${p.correctY - overflow}px) rotate(${rot}deg)`;
        setTimeout(() => s.snapPiece(pieceId), 150);
      } else {
        // Keep high z-index until state commits so it stays on top
        pieceEl.style.transform = `translate(${finalX - overflow}px, ${finalY - overflow}px) rotate(${rot}deg)`;
        setTimeout(() => {
          s.movePiece(pieceId, finalX, finalY);
          pieceEl.style.zIndex = '';
        }, 150);
      }

      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  }, [toBoard]);

  if (!imageDataUrl) return null;

  const overflow = cellSize * 0.3;
  const pieceSize = cellSize + overflow * 2;

  return (
    <div className="puzzle-container" ref={containerRef}>
      <div
        className="puzzle-scaler"
        style={{ transform: `scale(${cssScale})` }}
      >
        <div
          ref={boardRef}
          className="puzzle-board-area"
          style={{
            width: boardWidth,
            height: totalHeight,
            position: 'relative',
          }}
          onPointerDown={onPointerDown}
        >
          {/* Board grid outline */}
          <svg
            className="board-grid"
            width={boardWidth}
            height={boardHeight}
            viewBox={`0 0 ${boardWidth} ${boardHeight}`}
          >
            <rect
              x={0} y={0}
              width={boardWidth} height={boardHeight}
              fill="none"
              stroke="var(--board-border)"
              strokeWidth="2"
              rx="4"
            />
            {Array.from({ length: cols - 1 }, (_, i) => (
              <line
                key={`v${i}`}
                x1={(i + 1) * cellSize} y1={0}
                x2={(i + 1) * cellSize} y2={boardHeight}
                stroke="var(--board-grid)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            ))}
            {Array.from({ length: rows - 1 }, (_, i) => (
              <line
                key={`h${i}`}
                x1={0} y1={(i + 1) * cellSize}
                x2={boardWidth} y2={(i + 1) * cellSize}
                stroke="var(--board-grid)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            ))}
          </svg>

          {/* Tray separator */}
          <div
            style={{
              position: 'absolute',
              top: boardHeight,
              left: 8,
              right: 8,
              height: 1,
              background: 'var(--board-grid)',
            }}
          />

          {/* Pieces */}
          {pieces.map((piece) => (
            <Piece
              key={piece.id}
              piece={piece}
              cellSize={cellSize}
              overflow={overflow}
              pieceSize={pieceSize}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              imageDataUrl={imageDataUrl}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
