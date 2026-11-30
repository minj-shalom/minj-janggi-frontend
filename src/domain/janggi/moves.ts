import { BOARD_FILES, BOARD_RANKS } from "./constants";
import type { Board, Move, MoveRecord, Piece, Point, Side } from "./types";

export const cloneBoard = (board: Board): Board => board.map((row) => row.map((p) => (p ? { ...p } : null)));

export const isInside = ({ file, rank }: Point) => file >= 0 && file < BOARD_FILES && rank >= 0 && rank < BOARD_RANKS;

export const isSamePoint = (a: Point | null | undefined, b: Point | null | undefined) =>
  !!a && !!b && a.file === b.file && a.rank === b.rank;

export const pieceAt = (board: Board, { file, rank }: Point): Piece | null => board[rank]?.[file] ?? null;

/** 한수쉼은 장의 칸에서 제자리 수(from 과 to 가 같음)로 나타내요 */
export const isPassMove = (move: Move): boolean => isSamePoint(move.from, move.to);

/** 해당 진영 장의 칸 */
export function findGeneral(board: Board, side: Side): Point | null {
  for (let rank = 0; rank < board.length; rank++) {
    for (let file = 0; file < board[rank].length; file++) {
      const piece = board[rank][file];
      if (piece?.side === side && piece.kind === "general") return { file, rank };
    }
  }
  return null;
}

/** 한수쉼 수 (장이 없으면 null) */
export function getPassMove(board: Board, side: Side): Move | null {
  const general = findGeneral(board, side);
  return general ? { from: { ...general }, to: { ...general } } : null;
}

/** 직전 수가 한수쉼이었는지 */
export const lastMovePassed = (moves: MoveRecord[]): boolean => {
  const last = moves[moves.length - 1];
  return !!last && isPassMove(last);
};

/**
 * 수를 두어 바뀐 보드와 기록을 만들어요. 합법인지는 서버가 판정하므로 여기서는 확인하지 않아요.
 * 출발 칸에 기물이 없으면 null, 한수쉼이면 보드는 그대로예요.
 */
export function applyMove(board: Board, move: Move): { board: Board; record: MoveRecord } | null {
  const piece = pieceAt(board, move.from);
  if (!piece) return null;
  if (isPassMove(move)) {
    return {
      board: cloneBoard(board),
      record: { from: { ...move.from }, to: { ...move.to }, piece: { ...piece }, captured: null },
    };
  }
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
