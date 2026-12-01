import { axios, type ApiResponse } from "@/configs";
import type { Move } from "@/domain/janggi";
import type { Engine } from "./types";

/** 상급 난이도는 수 하나에 10초쯤 생각하므로 넉넉히 기다려요 */
const ENGINE_TIMEOUT_MS = 45_000;

interface BestMoveResponse {
  move: Move;
  /** 한수쉼이면 true */
  pass: boolean;
  score: number;
  depth: number;
  nodes: number;
  elapsedMs: number;
}

/** 서버의 장기 엔진 (난이도마다 생각하는 깊이와 시간이 달라요) */
export const apiEngine: Engine = {
  async getBestMove({ board, turn, moveCount, lastMovePassed, history }, level) {
    const response = await axios.post<ApiResponse<BestMoveResponse>>(
      "/engine/best-move",
      { position: { board, turn, moveCount, lastMovePassed, history }, level },
      { timeout: ENGINE_TIMEOUT_MS },
    );
    const { move } = response.data.data;
    return { from: move.from, to: move.to };
  },
};
