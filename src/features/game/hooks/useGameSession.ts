import { App } from "antd";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getErrorMessage } from "@/configs";
import {
  findGeneral,
  finishGame,
  getHumanSide,
  getPassMove,
  getScores,
  isSamePoint,
  lastMovePassed,
  opponentOf,
  pieceAt,
  playMove,
  resign,
  tickClock,
  undoLastMove,
  type Game,
  type Move,
  type Point,
} from "@/domain/janggi";
import { engine } from "@/engine";
import { useGetPositionInfo, useSaveGame } from "../api";

/** 시계를 갱신하는 간격 (실제 경과 시간으로 계산하므로 정확도에는 영향이 없어요) */
const CLOCK_INTERVAL_MS = 500;
/** 수를 두지 않아도 진행 중인 대국을 저장하는 간격 */
const AUTOSAVE_INTERVAL_MS = 5000;

/**
 * 대국 한 판의 진행 상태 (선택 · 이동 · 엔진 응수 · 시계 · 저장).
 * 장기 규칙(합법 수 · 점수 · 외통 · 10점 이하 · 200수 · 한수쉼 패배)은 서버가 판정하고, 여기서는 그 결과를 따라요.
 */
export function useGameSession(initialGame: Game) {
  const [game, setGame] = useState(initialGame);
  const [selected, setSelected] = useState<Point | null>(null);
  /** 엔진이 수를 주지 못한 오류 (그 국면(수 번호)에서만 보여줘요) */
  const [engineFailure, setEngineFailure] = useState<{ message: string; at: number } | null>(null);
  const [engineRetry, setEngineRetry] = useState(0);
  const { mutate: save } = useSaveGame();
  const { message } = App.useApp();

  const mySide = getHumanSide(game);
  const engineSide = opponentOf(mySide);
  const playing = game.status === "playing";

  /* ---------- 서버가 판정한 국면 (합법 수 · 점수 · 종료) ---------- */
  const positionQuery = useGetPositionInfo(game);
  const positionInfo = playing ? positionQuery.data : undefined;
  const end = positionInfo?.end ?? null;
  /** 서버 판정이 끝나서 이 국면에서 계속 둘 수 있는 상태 */
  const ready = playing && !!positionInfo && !end;
  const isMyTurn = ready && game.turn === mySide;
  const legalMoves = positionInfo?.moves;

  const targets = useMemo(
    () =>
      selected && isMyTurn && legalMoves
        ? legalMoves.filter((m) => !m.pass && isSamePoint(m.from, selected)).map((m) => m.to)
        : [],
    [selected, isMyTurn, legalMoves],
  );
  const canPass = isMyTurn && !!legalMoves?.some((m) => m.pass);

  /* ---------- 장군 · 멍군 ---------- */
  // 서버가 알려준 inCheck 는 "둘 차례인 쪽의 장이 장군인지"예요. 장군이면 장을 지키는 수(멍군)만 합법 수로 내려와요.
  const checkedSide = playing && positionInfo?.inCheck ? game.turn : null;
  const checkAt = useMemo(() => (checkedSide ? findGeneral(game.board, checkedSide) : null), [checkedSide, game.board]);
  /** 내가 장군을 당했을 때 멍군을 둘 수 있는 기물의 칸 */
  const movable = useMemo(() => {
    if (checkedSide !== mySide || !isMyTurn || !legalMoves) return [];
    const unique = new Map<string, Point>();
    for (const m of legalMoves) if (!m.pass) unique.set(`${m.from.file},${m.from.rank}`, m.from);
    return [...unique.values()];
  }, [checkedSide, mySide, isMyTurn, legalMoves]);
  const scores = useMemo(() => getScores(game.board), [game.board]);

  // 규칙으로 대국이 끝난 국면이면 서버가 알려준 결과로 끝냄 (외통 · 10점 이하 · 200수 · 점수가 뒤진 채 한수쉼)
  // 서버의 판정 결과(외부)를 대국 상태에 반영하는 것이라 effect 안에서 상태를 바꿔요.
  useEffect(() => {
    if (!end || !playing) return;
    // oxlint-disable-next-line react/set-state-in-effect
    setSelected(null);
    setGame((g) => finishGame(g, { winner: end.winner, reason: end.reason }, Date.now()));
  }, [end, playing]);

  /* ---------- 저장 ---------- */
  /**
   * 서버가 이 국면을 판정하기 전에는 저장하지 않아요. (방금 둔 수로 대국이 끝났을 수 있는데 "진행 중"으로 저장하면
   * 서버가 규칙에 맞지 않는 대국으로 거부해요.) 끝난 대국이거나, 서버가 "계속 둘 수 있다"고 확인한 국면만 저장해요.
   */
  const savable = !playing || (!!positionInfo && !positionInfo.end);
  const gameRef = useRef(game);
  const savableRef = useRef(savable);
  // 레이아웃 단계에서 갱신해야 아래 저장 effect 의 정리(cleanup)가 방금 바뀐 상태(예: 기권)를 봐요
  useLayoutEffect(() => {
    gameRef.current = game;
    savableRef.current = savable;
  });
  const saveIfSavable = useCallback(() => {
    if (savableRef.current) save(gameRef.current);
  }, [save]);

  // 수를 두거나 대국이 끝나면 바로 저장
  const movesCount = game.moves.length;
  const initialMovesCount = useRef(initialGame.moves.length);
  useEffect(() => {
    if (!savable) return;
    if (movesCount === initialMovesCount.current && gameRef.current.status === "playing") return;
    save(gameRef.current);
  }, [movesCount, game.status, savable, save]);

  // 진행 중에는 주기적으로 저장하고, 화면을 떠날 때도 저장 (시계 반영)
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(saveIfSavable, AUTOSAVE_INTERVAL_MS);
    window.addEventListener("pagehide", saveIfSavable);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", saveIfSavable);
      saveIfSavable();
    };
  }, [playing, saveIfSavable]);

  /* ---------- 시계 ---------- */
  useEffect(() => {
    if (!playing) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const delta = now - last;
      last = now;
      setGame((g) => tickClock(g, delta, now));
    }, CLOCK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [playing]);

  /* ---------- 엔진 차례 (서버 엔진에 물어봄) ---------- */
  const engineTurn = ready && game.turn === engineSide;
  const engineError = engineFailure && engineFailure.at === movesCount ? engineFailure.message : null;
  useEffect(() => {
    if (!engineTurn) return;
    let cancelled = false;
    const startedAt = movesCount;
    const current = gameRef.current;
    engine
      .getBestMove(
        {
          board: current.board,
          turn: engineSide,
          moveCount: movesCount,
          lastMovePassed: lastMovePassed(current.moves),
          history: {
            initialBoard: current.initialBoard,
            moves: current.moves.map(({ from, to }) => ({ from, to })),
          },
        },
        current.level,
      )
      .then((move) => {
        if (cancelled) return;
        setGame((g) => (g.moves.length === startedAt && g.turn === engineSide ? playMove(g, move, Date.now()) : g));
      })
      .catch((error: unknown) => {
        if (!cancelled) setEngineFailure({ message: getErrorMessage(error), at: startedAt });
      });
    return () => {
      cancelled = true;
    };
  }, [engineTurn, engineSide, movesCount, engineRetry]);

  /* ---------- 사용자 동작 ---------- */
  const play = useCallback((move: Move) => {
    setSelected(null);
    setGame((g) => playMove(g, move, Date.now()));
  }, []);

  const selectPoint = useCallback(
    (point: Point) => {
      if (!isMyTurn) return;
      if (selected) {
        if (isSamePoint(selected, point)) return setSelected(null);
        if (targets.some((t) => isSamePoint(t, point))) return play({ from: selected, to: point });
      }
      const mine = pieceAt(game.board, point)?.side === mySide;
      // 장군인데 멍군을 둘 수 없는 기물을 누르면 이유를 알려줘요
      if (mine && checkedSide === mySide && !legalMoves?.some((m) => !m.pass && isSamePoint(m.from, point))) {
        message.warning({
          key: "check-hint",
          content: "장군이에요! 장을 지키는 수(멍군)만 둘 수 있어요. 초록 점선 기물을 움직이세요.",
        });
      }
      setSelected(mine ? point : null);
    },
    [isMyTurn, selected, targets, play, game.board, mySide, checkedSide, legalMoves, message],
  );

  /** 한수쉼 (점수가 뒤진 채 쉬면 패배하므로 화면에서 한 번 더 물어봐요) */
  const pass = useCallback(() => {
    if (!canPass) return;
    const move = getPassMove(game.board, mySide);
    if (move) play(move);
  }, [canPass, game.board, mySide, play]);

  const canUndo = playing && game.moves.some((m) => m.piece.side === mySide);

  const undo = useCallback(() => {
    setSelected(null);
    setGame((g) => {
      let next = undoLastMove(g, Date.now());
      // 내 차례로 돌아올 때까지 무르기 (엔진의 응수까지 함께)
      if (next.turn !== mySide && next.moves.length > 0) next = undoLastMove(next, Date.now());
      return next;
    });
  }, [mySide]);

  const giveUp = useCallback(() => {
    setSelected(null);
    setGame((g) => resign(g, mySide, Date.now()));
  }, [mySide]);

  return {
    game,
    mySide,
    selected,
    targets,
    lastMove: game.moves[game.moves.length - 1] ?? null,
    scores,
    /** 장군을 당한 진영 (장군이 아니면 null) */
    checkedSide,
    /** 장군을 당한 장의 칸 */
    checkAt,
    /** 장군일 때 멍군을 둘 수 있는 내 기물의 칸 */
    movable,
    /** 서버가 판정해 준 국면 정보 (아직 못 받았으면 undefined) */
    positionInfo,
    /** 국면 정보를 불러오지 못한 오류 */
    positionError: playing && positionQuery.isError ? getErrorMessage(positionQuery.error) : null,
    retryPosition: () => void positionQuery.refetch(),
    /** 서버 엔진이 수를 계산하는 중 */
    thinking: engineTurn && !engineError,
    engineError,
    retryEngine: () => {
      setEngineFailure(null);
      setEngineRetry((n) => n + 1);
    },
    isMyTurn,
    canUndo,
    canPass,
    selectPoint,
    undo,
    pass,
    resign: giveUp,
  };
}
