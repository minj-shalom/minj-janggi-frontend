import { getPlaceholderMoves } from "@/domain/janggi";
import type { Engine } from "./types";

/** [스텁] 임시 이동 규칙 안에서 무작위로 두는 엔진. 실제 엔진이 붙기 전까지 화면 흐름 확인용이에요. */
export const randomEngine: Engine = {
  async getBestMove(position) {
    const moves = getPlaceholderMoves(position.board, position.turn);
    if (moves.length === 0) throw new Error("둘 수 있는 수가 없어요");
    await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 500));
    return moves[Math.floor(Math.random() * moves.length)];
  },
};
