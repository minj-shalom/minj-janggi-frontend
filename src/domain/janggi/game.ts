import { DEFAULT_TIME_CONTROL, FIRST_SIDE, opponentOf } from "./constants";
import { applyMove, cloneBoard, hasGeneral } from "./moves";
import { createInitialBoard } from "./setup";
import type { Game, GameResult, Level, Move, PlayerInfo, SetupId, Side, SideClock, TimeControl } from "./types";

const createClock = (tc: TimeControl): SideClock => ({
  mainMs: tc.mainSeconds * 1000,
  periodMs: tc.byoyomiSeconds * 1000,
  periodsLeft: tc.byoyomiPeriods,
});

export interface CreateGameInput {
  id: string;
  now: number;
  level: Level;
  /** 사람이 두는 진영 */
  mySide: Side;
  mySetup: SetupId;
  opponentSetup: SetupId;
  /** 생략하면 기본 시간 규칙(본시간 5분 + 초읽기 30초 3회) */
  timeControl?: TimeControl;
  myName?: string;
  engineName?: string;
}

/** 새 대국 */
export function createGame(input: CreateGameInput): Game {
  const { mySide } = input;
  const engineSide = opponentOf(mySide);
  const setups = { [mySide]: input.mySetup, [engineSide]: input.opponentSetup } as Record<Side, SetupId>;
  const players = {
    [mySide]: { side: mySide, type: "human", name: input.myName ?? "나" } satisfies PlayerInfo,
    [engineSide]: { side: engineSide, type: "engine", name: input.engineName ?? "장기 AI" } satisfies PlayerInfo,
  } as Record<Side, PlayerInfo>;
  const initialBoard = createInitialBoard(setups.cho, setups.han);
  const timeControl = input.timeControl ?? DEFAULT_TIME_CONTROL;
  const clock = createClock(timeControl);

  return {
    id: input.id,
    version: 2,
    createdAt: input.now,
    updatedAt: input.now,
    status: "playing",
    level: input.level,
    timeControl,
    setups,
    players,
    initialBoard,
    board: cloneBoard(initialBoard),
    turn: FIRST_SIDE,
    moves: [],
    clocks: { cho: { ...clock }, han: { ...clock } },
    result: null,
  };
}

const finish = (game: Game, result: GameResult, now: number): Game => ({
  ...game,
  status: "finished",
  result,
  updatedAt: now,
});

/** 수를 둠 (규칙 검증 없음 - 차례인 진영의 기물만 확인). 불가능하면 원래 상태 그대로 */
export function playMove(game: Game, move: Move, now: number): Game {
  if (game.status !== "playing") return game;
  const applied = applyMove(game.board, move);
  if (!applied || applied.record.piece.side !== game.turn) return game;

  const mover = game.clocks[game.turn];
  const next: Game = {
    ...game,
    board: applied.board,
    moves: [...game.moves, applied.record],
    turn: opponentOf(game.turn),
    // 초읽기 안에 두었으면 횟수는 그대로, 다음 수를 위해 시간만 다시 채워요
    clocks: { ...game.clocks, [game.turn]: { ...mover, periodMs: game.timeControl.byoyomiSeconds * 1000 } },
    updatedAt: now,
  };
  // [임시] 규칙 단계 전까지는 상대 장을 잡으면 승리로 처리해요
  if (!hasGeneral(next.board, next.turn)) return finish(next, { winner: game.turn, reason: "checkmate" }, now);
  return next;
}

/** 한 수 무르기 (처음 보드에서 다시 재생해서 잡힌 기물까지 되살려요) */
export function undoLastMove(game: Game, now: number): Game {
  if (game.status !== "playing" || game.moves.length === 0) return game;
  const moves = game.moves.slice(0, -1);
  let board = cloneBoard(game.initialBoard);
  for (const m of moves) board = applyMove(board, m)?.board ?? board;
  return { ...game, board, moves, turn: game.moves[game.moves.length - 1].piece.side, updatedAt: now };
}

/** 기권 */
export const resign = (game: Game, side: Side, now: number): Game =>
  game.status === "playing" ? finish(game, { winner: opponentOf(side), reason: "resign" }, now) : game;

/**
 * 한 쪽 시계를 경과 시간만큼 진행해요.
 * 본시간을 먼저 쓰고, 다 쓰면 초읽기에 들어가요. 초읽기 한 번이 끝날 때마다 횟수가 하나씩 줄고
 * 새 초읽기가 시작되며, 횟수가 0이 되면 timedOut 이에요.
 */
export function advanceClock(
  clock: SideClock,
  deltaMs: number,
  byoyomiMs: number,
): { clock: SideClock; timedOut: boolean } {
  let { mainMs, periodMs, periodsLeft } = clock;
  let left = deltaMs;

  const usedMain = Math.min(mainMs, left);
  mainMs -= usedMain;
  left -= usedMain;

  while (left > 0 && periodsLeft > 0) {
    if (periodMs > left) {
      periodMs -= left;
      left = 0;
    } else {
      left -= periodMs;
      periodsLeft -= 1;
      periodMs = periodsLeft > 0 ? byoyomiMs : 0;
    }
  }

  return { clock: { mainMs, periodMs, periodsLeft }, timedOut: periodsLeft === 0 };
}

/** 시계 진행 - 초읽기를 모두 쓰면 시간패 */
export function tickClock(game: Game, deltaMs: number, now: number): Game {
  if (game.status !== "playing" || deltaMs <= 0) return game;
  const { clock, timedOut } = advanceClock(game.clocks[game.turn], deltaMs, game.timeControl.byoyomiSeconds * 1000);
  const next: Game = { ...game, clocks: { ...game.clocks, [game.turn]: clock }, updatedAt: now };
  return timedOut ? finish(next, { winner: opponentOf(game.turn), reason: "timeout" }, now) : next;
}

/** 저장소에서 읽은 값이 대국 데이터인지 가볍게 확인 */
export function isGame(value: unknown): value is Game {
  if (!value || typeof value !== "object") return false;
  const g = value as Partial<Game>;
  return (
    typeof g.id === "string" &&
    g.version === 2 &&
    Array.isArray(g.board) &&
    Array.isArray(g.initialBoard) &&
    Array.isArray(g.moves) &&
    !!g.players &&
    !!g.clocks &&
    !!g.timeControl
  );
}

/** 사람이 두는 진영 */
export const getHumanSide = (game: Game): Side => (game.players.cho.type === "human" ? "cho" : "han");

export type Outcome = "win" | "lose" | "draw";

/** 사람 기준 결과 (끝나지 않았으면 null) */
export function getOutcome(game: Game): Outcome | null {
  if (!game.result) return null;
  if (game.result.winner === null) return "draw";
  return game.result.winner === getHumanSide(game) ? "win" : "lose";
}
