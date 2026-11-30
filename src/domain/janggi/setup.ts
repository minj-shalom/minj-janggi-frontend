import { BOARD_FILES, BOARD_RANKS, SETUPS } from "./constants";
import type { Board, Piece, PieceKind, SetupId, Side } from "./types";

const emptyBoard = (): Board => Array.from({ length: BOARD_RANKS }, () => Array<Piece | null>(BOARD_FILES).fill(null));

/** 한 진영의 기물을 보드에 배치 (한은 180° 돌려서 같은 상차림이 자기 기준 왼쪽부터 놓이게 함) */
function placeSide(board: Board, side: Side, setupId: SetupId) {
  const setup = SETUPS.find((s) => s.id === setupId) ?? SETUPS[0];
  const flip = side === "han";
  const back = flip ? 0 : 9;
  const dir = flip ? 1 : -1;
  const put = (file: number, rankOffset: number, kind: PieceKind) => {
    const f = flip ? BOARD_FILES - 1 - file : file;
    board[back + dir * rankOffset][f] = { side, kind };
  };

  put(0, 0, "chariot");
  put(1, 0, setup.pattern[0]);
  put(2, 0, setup.pattern[1]);
  put(3, 0, "guard");
  put(5, 0, "guard");
  put(6, 0, setup.pattern[2]);
  put(7, 0, setup.pattern[3]);
  put(8, 0, "chariot");
  put(4, 1, "general");
  put(1, 2, "cannon");
  put(7, 2, "cannon");
  [0, 2, 4, 6, 8].forEach((file) => put(file, 3, "soldier"));
}

/** 초기 배치 */
export function createInitialBoard(choSetup: SetupId, hanSetup: SetupId): Board {
  const board = emptyBoard();
  placeSide(board, "cho", choSetup);
  placeSide(board, "han", hanSetup);
  return board;
}
