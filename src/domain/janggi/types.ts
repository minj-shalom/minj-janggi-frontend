/** 장기 도메인 타입 - UI와 무관한 순수 TypeScript (JSON 직렬화 가능) */

/** 진영: 초(청, 선공) / 한(홍) */
export type Side = "cho" | "han";

export type PieceKind = "general" | "chariot" | "cannon" | "horse" | "elephant" | "guard" | "soldier";

export interface Piece {
  side: Side;
  kind: PieceKind;
}

/** 교차점 좌표. file: 0~8 (왼쪽→오른쪽), rank: 0~9 (위→아래, 0 은 한의 뒷줄 / 9 는 초의 뒷줄) */
export interface Point {
  file: number;
  rank: number;
}

/** board[rank][file] */
export type Board = (Piece | null)[][];

/** 엔진에 넘기는 국면 */
export interface Position {
  board: Board;
  turn: Side;
}

/** 수 (엔진이 돌려주는 값) */
export interface Move {
  from: Point;
  to: Point;
}

/** 수순에 기록되는 수 */
export interface MoveRecord extends Move {
  piece: Piece;
  captured: Piece | null;
}

/** 난이도 */
export type Level = "beginner" | "novice" | "intermediate" | "advanced" | "master";

/** 상차림: M = 마, S = 상. 자기 기준 왼쪽부터 (1·2·6·7번 줄) */
export type SetupId = "MSSM" | "MSMS" | "SMMS" | "SMSM";

export type PlayerType = "human" | "engine";

export interface PlayerInfo {
  side: Side;
  type: PlayerType;
  name: string;
}

export type GameStatus = "playing" | "finished";

/**
 * 대국이 끝난 이유 (무승부는 없어요)
 * - checkmate: 외통 / resign: 기권 / timeout: 시간패
 * - score: 점수로 승부 (어느 한 쪽이 10점 이하 · 200수 도달)
 * - pass: 점수가 뒤진 채 한수쉼을 해서 패배
 */
export type ResultReason = "checkmate" | "resign" | "timeout" | "score" | "pass";

export interface GameResult {
  winner: Side;
  reason: ResultReason;
}

/** 점수 (처음 초 72 · 한 73.5, 남은 기물 점수 합이고 기물을 잃을 때마다 깎여요) */
export interface Scores {
  cho: number;
  han: number;
}

/** 규칙으로 끝난 국면의 세부 이유 (서버가 알려줘요) */
export type EndDetail = "checkmate" | "pass_behind" | "low_score" | "move_limit";

/** 시간 규칙: 본시간을 다 쓰면 초읽기 시간이 정해진 횟수만큼 주어져요 */
export interface TimeControl {
  /** 한 쪽당 본시간(초) */
  mainSeconds: number;
  /** 초읽기 한 번당 시간(초) - 이 안에 두면 횟수가 줄지 않아요 */
  byoyomiSeconds: number;
  /** 초읽기 횟수 - 모두 쓰면 시간패 */
  byoyomiPeriods: number;
}

/** 한 쪽의 시계 */
export interface SideClock {
  /** 남은 본시간(ms) */
  mainMs: number;
  /** 지금 초읽기 한 번에서 남은 시간(ms) - 본시간이 남아 있는 동안은 가득 차 있어요 */
  periodMs: number;
  /** 남은 초읽기 횟수 */
  periodsLeft: number;
}

/** 대국 전체 상태 (그대로 JSON 으로 저장 가능) */
export interface Game {
  id: string;
  version: 2;
  createdAt: number;
  updatedAt: number;
  status: GameStatus;
  level: Level;
  timeControl: TimeControl;
  setups: Record<Side, SetupId>;
  players: Record<Side, PlayerInfo>;
  /** 첫 수를 두기 전의 보드 (복기 · 무르기용) */
  initialBoard: Board;
  board: Board;
  turn: Side;
  moves: MoveRecord[];
  clocks: Record<Side, SideClock>;
  result: GameResult | null;
}
