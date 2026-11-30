import { BOARD_FILES, BOARD_RANKS } from "./constants";
import type { Board, MoveRecord, Move, Piece, Point, Side } from "./types";

export const cloneBoard = (board: Board): Board => board.map((row) => row.map((p) => (p ? { ...p } : null)));

export const isInside = ({ file, rank }: Point) => file >= 0 && file < BOARD_FILES && rank >= 0 && rank < BOARD_RANKS;

export const isSamePoint = (a: Point | null | undefined, b: Point | null | undefined) =>
  !!a && !!b && a.file === b.file && a.rank === b.rank;

export const pieceAt = (board: Board, { file, rank }: Point): Piece | null => board[rank]?.[file] ?? null;

/**
 * [임시] 이동 가능 위치 - 규칙 검증 없이 상하좌우 한 칸 (자기 기물이 있는 칸 제외).
 * 2단계에서 기물별 이동 규칙(차·포·마·상·궁성 등)으로 교체해요.
 */
export function getPlaceholderTargets(board: Board, from: Point): Point[] {
  const piece = pieceAt(board, from);
  if (!piece) return [];
  return [
    { file: from.file, rank: from.rank - 1 },
    { file: from.file, rank: from.rank + 1 },
    { file: from.file - 1, rank: from.rank },
    { file: from.file + 1, rank: from.rank },
  ].filter((to) => isInside(to) && pieceAt(board, to)?.side !== piece.side);
}

/** [임시] 한 쪽이 둘 수 있는 모든 수 (엔진 스텁용) */
export function getPlaceholderMoves(board: Board, side: Side): Move[] {
  const moves: Move[] = [];
  board.forEach((row, rank) =>
    row.forEach((piece, file) => {
      if (piece?.side !== side) return;
      const from = { file, rank };
      getPlaceholderTargets(board, from).forEach((to) => moves.push({ from, to }));
    }),
  );
  return moves;
}

/** 수를 둔 결과 (규칙 검증 없음). 출발 칸에 기물이 없으면 null */
export function applyMove(board: Board, move: Move): { board: Board; record: MoveRecord } | null {
  const piece = pieceAt(board, move.from);
  if (!piece) return null;
  const next = cloneBoard(board);
  const captured = next[move.to.rank][move.to.file];
  next[move.to.rank][move.to.file] = piece;
  next[move.from.rank][move.from.file] = null;
  return {
    board: next,
    record: {
      from: { ...move.from },
      to: { ...move.to },
      piece: { ...piece },
      captured: captured ? { ...captured } : null,
    },
  };
}

/** 해당 진영이 잡은 기물 */
export const getCapturedBy = (moves: MoveRecord[], side: Side): Piece[] =>
  moves.filter((m) => m.piece.side === side && m.captured).map((m) => m.captured as Piece);

export const hasGeneral = (board: Board, side: Side) =>
  board.some((row) => row.some((p) => p?.side === side && p.kind === "general"));
