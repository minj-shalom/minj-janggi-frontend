import type { Level, Move, Position } from "@/domain/janggi";

/**
 * 장기 엔진 인터페이스.
 * 나중에 Web Worker 에서 도는 직접 만든 엔진이나 외부 엔진으로 구현체만 바꿔 끼울 수 있어요.
 */
export interface Engine {
  /** 주어진 국면에서 차례인 쪽의 최선의 수 */
  getBestMove(position: Position, level: Level): Promise<Move>;
}
