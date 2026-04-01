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

/** Piece on the board (absolute positioned) */
const BoardPiece = memo(function BoardPiece({ piece, cellSize, overflow, pieceSize, boardWidth, boardHeight, imageDataUrl }: PieceProps) {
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
        <path d={piece.scaledPath} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="4" />
        <path d={piece.scaledPath} fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="12" />
      </svg>
    </div>
  );
});

interface TrayPieceProps extends PieceProps {
  scale: number;
}

/** Piece in the tray (inline flow, scaled) */
const TrayPiece = memo(function TrayPiece({ piece, cellSize, overflow, pieceSize, boardWidth, boardHeight, imageDataUrl, scale }: TrayPieceProps) {
  const rot = piece.rotation;
  const s = pieceSize * scale;
  return (
    <div
      data-piece-id={piece.id}
      className="tray-piece-wrapper"
      style={{ width: s, height: s, flexShrink: 0, position: 'relative' }}
    >
      <div
        className="piece"
        style={{
          width: pieceSize,
          height: pieceSize,
          transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`,
          position: 'absolute',
          top: '50%',
          left: '50%',
          transformOrigin: 'center',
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
          <path d={piece.scaledPath} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="4" />
          <path d={piece.scaledPath} fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="12" />
        </svg>
      </div>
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
  const phase = usePuzzleStore((s) => s.phase);
  const boardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const [cssScale, setCssScale] = useState(1);
  const [landscape, setLandscape] = useState(false);

  // Tray needs to fit one piece (with overflow for tabs) + padding
  const overflow = cellSize * 0.3;
  const pieceSize = cellSize + overflow * 2;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const compute = () => {
      const rect = el.getBoundingClientRect();
      const availW = rect.width - 4;
      const availH = rect.height - 4;

      // Reserve fixed pixel space for the tray (unscaled piece size will be scaled later)
      // Try different scales and pick the one that leaves enough room for the tray
      const tryLayout = (isLand: boolean) => {
        if (isLand) {
          // Board on left, tray on right
          // scale * boardWidth + scale * pieceSize + gap <= availW
          // scale * boardHeight <= availH
          const s = Math.min(availW / (boardWidth + pieceSize + 8), availH / boardHeight);
          return s;
        } else {
          // Board on top, tray on bottom
          // scale * boardWidth <= availW
          // scale * boardHeight + scale * pieceSize + gap <= availH
          const s = Math.min(availW / boardWidth, availH / (boardHeight + pieceSize + 8));
          return s;
        }
      };

      const portScale = tryLayout(false);
      const landScale = tryLayout(true);
      const useLandscape = landScale > portScale;
      setLandscape(useLandscape);
      setCssScale(useLandscape ? landScale : portScale);
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(el);
    return () => observer.disconnect();
  }, [boardWidth, boardHeight, pieceSize]);

  // Reset tray scroll on new game
  const totalPieces = pieces.length;
  useEffect(() => {
    if (trayRef.current) {
      trayRef.current.scrollLeft = 0;
      trayRef.current.scrollTop = 0;
    }
  }, [totalPieces]);

  // Map client coords to board coords
  const toBoard = useCallback((clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left) / cssScale,
      y: (clientY - rect.top) / cssScale,
    };
  }, [cssScale]);

  // Drag from tray: piece becomes position:fixed following cursor, then placed on board
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const pieceEl = (e.target as HTMLElement).closest('[data-piece-id]') as HTMLElement | null;
    if (!pieceEl) return;
    const pieceId = Number(pieceEl.dataset.pieceId);
    const state = usePuzzleStore.getState();
    const piece = state.pieces.find((p) => p.id === pieceId);
    if (!piece || piece.placed) return;

    // For board pieces, prevent default immediately
    if (!piece.inTray) {
      e.preventDefault();
      e.stopPropagation();
    }

    const startX = e.clientX;
    const startY = e.clientY;
    const overflow = state.cellSize * 0.3;
    const rot = piece.rotation;
    const liftX = -3;
    const liftY = -5;
    let didMove = false;
    let dragActivated = !piece.inTray; // board pieces start drag immediately
    let floatEl: HTMLElement | null = null;

    let curX: number;
    let curY: number;

    if (piece.inTray) {
      const b = toBoard(e.clientX, e.clientY);
      curX = b.x - state.cellSize / 2;
      curY = b.y - state.cellSize / 2;
    } else {
      curX = piece.x;
      curY = piece.y;
    }

    const board = toBoard(e.clientX, e.clientY);
    const offsetX = board.x - curX;
    const offsetY = board.y - curY;

    // Find all group piece elements for group dragging
    let groupEls: HTMLElement[] = [];
    const groupPieces: PieceData[] = [];

    if (!piece.inTray) {
      // Collect all pieces in this group
      const gid = piece.groupId;
      for (const p of state.pieces) {
        if (p.groupId === gid && !p.placed) groupPieces.push(p);
      }
      // Find their DOM elements
      const boardEl = boardRef.current!;
      groupEls = groupPieces.map((p) =>
        boardEl.querySelector(`[data-piece-id="${p.id}"]`) as HTMLElement
      ).filter(Boolean);

      for (const el of groupEls) {
        el.classList.add('piece-dragging');
        el.style.zIndex = '10000';
      }
      // Apply lift to all
      for (const p of groupPieces) {
        const el = groupEls.find((e) => Number(e.dataset.pieceId) === p.id);
        if (el) {
          el.style.transform = `translate(${p.x - overflow + liftX}px, ${p.y - overflow + liftY}px) rotate(${p.rotation}deg)`;
        }
      }
      floatEl = pieceEl; // primary piece for reference
    }

    const activateTrayDrag = () => {
      dragActivated = true;
      floatEl = pieceEl.querySelector('.piece')!.cloneNode(true) as HTMLElement;
      floatEl.setAttribute('data-piece-id', String(piece.id));
      floatEl.classList.add('piece', 'piece-dragging');
      floatEl.style.position = 'absolute';
      floatEl.style.top = '0';
      floatEl.style.left = '0';
      floatEl.style.zIndex = '10000';
      floatEl.style.transform = `translate(${curX - overflow + liftX}px, ${curY - overflow + liftY}px) rotate(${rot}deg)`;
      boardRef.current!.appendChild(floatEl);
      pieceEl.style.opacity = '0.3';
    };

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      // For tray pieces, only activate drag when moving toward the board
      if (piece.inTray && !dragActivated) {
        const towardBoard = landscape ? dx < -10 : dy < -10;
        const scrollDir = landscape ? Math.abs(dy) : Math.abs(dx);
        // If scrolling along the tray, don't activate
        if (scrollDir > 10 && !towardBoard) {
          cleanup();
          return;
        }
        if (!towardBoard) return;
        // Activate: now we take over
        ev.preventDefault();
        activateTrayDrag();
      }

      if (!dragActivated || !floatEl) return;

      didMove = true;
      const b = toBoard(ev.clientX, ev.clientY);
      const newX = b.x - offsetX;
      const newY = b.y - offsetY;
      const moveDx = newX - curX;
      const moveDy = newY - curY;
      curX = newX;
      curY = newY;

      if (piece.inTray) {
        floatEl.style.transform = `translate(${curX - overflow + liftX}px, ${curY - overflow + liftY}px) rotate(${rot}deg)`;
      } else {
        // Move entire group
        for (const gp of groupPieces) {
          gp.x += moveDx;
          gp.y += moveDy;
          const el = groupEls.find((e) => Number(e.dataset.pieceId) === gp.id);
          if (el) {
            el.style.transform = `translate(${gp.x - overflow + liftX}px, ${gp.y - overflow + liftY}px) rotate(${gp.rotation}deg)`;
          }
        }
      }
    };

    const cleanup = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
    };

    const onUp = () => {
      if (!dragActivated || !floatEl) {
        // Tap on tray piece = rotate
        if (!didMove && usePuzzleStore.getState().enableRotation) {
          usePuzzleStore.getState().rotatePiece(pieceId);
        }
        cleanup();
        return;
      }

      const s = usePuzzleStore.getState();

      // Clean up drag styling
      if (piece.inTray) {
        floatEl.classList.remove('piece-dragging');
      } else {
        for (const el of groupEls) {
          el.classList.remove('piece-dragging');
          el.style.zIndex = '';
        }
      }

      // Tap without moving = rotate 90°
      if (!didMove && s.enableRotation) {
        if (piece.inTray) {
          floatEl.remove();
          pieceEl.style.opacity = '';
        }
        const p = s.pieces.find((pp) => pp.id === pieceId)!;
        const newRot = p.rotation + 90;
        const snapThreshold = s.cellSize * SNAP_THRESHOLD_RATIO;
        const willBeCorrectRot = newRot % 360 === 0;
        const nearCorrectPos = !p.inTray && Math.abs(p.x - p.correctX) < snapThreshold && Math.abs(p.y - p.correctY) < snapThreshold;

        s.rotatePiece(pieceId);
        if (willBeCorrectRot && nearCorrectPos) {
          setTimeout(() => s.tryMerge(pieceId), 150);
        }
        cleanup();
        return;
      }

      if (piece.inTray) {
        floatEl.remove();
        pieceEl.style.opacity = '';
      }

      // Check if piece center is outside the board grid → return to tray
      const half = s.cellSize / 2;
      const outsideBoard = (curX + half) < 0 || (curY + half) < 0
        || (curX + half) > s.boardWidth || (curY + half) > s.boardHeight;

      if (outsideBoard && !piece.inTray) {
        s.returnToTray(pieceId);
      } else if (outsideBoard && piece.inTray) {
        // Missed the board from tray — piece stays in tray (no state change needed)
      } else {
        // Compute delta from original position
        const origPiece = s.pieces.find((pp) => pp.id === pieceId)!;
        const dx = curX - origPiece.x;
        const dy = curY - origPiece.y;
        s.moveGroup(pieceId, dx, dy);
        // Try merging with adjacent groups
        setTimeout(() => s.tryMerge(pieceId), 50);
      }

      cleanup();
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  }, [toBoard]);

  if (!imageDataUrl) return null;

  const boardPieces = pieces.filter((p) => !p.inTray);
  const trayPieces = pieces.filter((p) => p.inTray && !p.placed);

  const scaledBoardW = boardWidth * cssScale;
  const scaledBoardH = boardHeight * cssScale;
  const scaledPiece = pieceSize * cssScale;

  return (
    <div
      className={`puzzle-container ${landscape ? 'landscape' : 'portrait'}`}
      ref={containerRef}
      onPointerDown={onPointerDown}
    >
      <div className="puzzle-group">
      <div
        className="puzzle-board-wrapper"
        style={{
          width: scaledBoardW,
          height: scaledBoardH,
        }}
      >
        <div
          ref={boardRef}
          className={`puzzle-board-area ${phase === 'finished' ? 'puzzle-complete' : ''}`}
          style={{
            width: boardWidth,
            height: boardHeight,
            transform: `scale(${cssScale})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Board grid */}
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

          {/* Board pieces */}
          {boardPieces.map((piece) => (
            <BoardPiece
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

      {/* Scrollable tray */}
      <div
        ref={trayRef}
        className="puzzle-tray"
        style={landscape
          ? { width: scaledPiece + 8, height: scaledBoardH }
          : { height: scaledPiece + 8, width: scaledBoardW }
        }
      >
        <div className="tray-inner">
          {trayPieces.map((piece) => (
            <TrayPiece
              key={piece.id}
              piece={piece}
              cellSize={cellSize}
              overflow={overflow}
              pieceSize={pieceSize}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              imageDataUrl={imageDataUrl}
              scale={cssScale}
            />
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
