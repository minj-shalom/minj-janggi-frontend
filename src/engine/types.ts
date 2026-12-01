import type { Board, Level, Move, Side } from "@/domain/janggi";

/** 엔진에 넘기는 국면 (보드와 차례에 더해, 한수쉼 · 200수 규칙 판정에 필요한 정보) */
export interface EnginePosition {
  board: Board;
  turn: Side;
  /** 지금까지 둔 수 (한수쉼 포함) */
  moveCount: number;
  /** 직전 수가 한수쉼이었는지 */
  lastMovePassed: boolean;
  /** 처음 보드와 지금까지의 수순 (같은 국면 반복 제한 판정용) */
  history: { initialBoard: Board; moves: Move[] };
}

/**
 * 장기 엔진 인터페이스.
 * 지금은 서버(minj-janggi-backend)의 엔진을 호출하고, 다른 구현으로 바꿔 끼울 수 있어요.
 */
export interface Engine {
  /** 주어진 국면에서 차례인 쪽의 수. 한수쉼이면 from 과 to 가 같아요 */
  getBestMove(position: EnginePosition, level: Level): Promise<Move>;
}
