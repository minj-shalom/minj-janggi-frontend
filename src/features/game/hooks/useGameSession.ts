import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getHumanSide,
  getPlaceholderTargets,
  isSamePoint,
  opponentOf,
  pieceAt,
  playMove,
  resign,
  tickClock,
  undoLastMove,
  type Game,
  type Point,
} from "@/domain/janggi";
import { engine } from "@/engine";
import { useSaveGame } from "../api";

/** 시계를 갱신하는 간격 (실제 경과 시간으로 계산하므로 정확도에는 영향이 없어요) */
const CLOCK_INTERVAL_MS = 500;
/** 수를 두지 않아도 진행 중인 대국을 저장하는 간격 */
const AUTOSAVE_INTERVAL_MS = 5000;

/**
 * 대국 한 판의 진행 상태 (선택 · 이동 · 엔진 응수 · 시계 · 저장).
 * 규칙 검증은 도메인(규칙 단계)에서 붙이고, 여기서는 도메인 함수만 호출해요.
 */
export function useGameSession(initialGame: Game) {
  const [game, setGame] = useState(initialGame);
  const [selected, setSelected] = useState<Point | null>(null);
  const { mutate: save } = useSaveGame();

  const mySide = getHumanSide(game);
  const engineSide = opponentOf(mySide);
  const playing = game.status === "playing";
  const isMyTurn = playing && game.turn === mySide;

  const targets = useMemo(
    () => (selected && isMyTurn ? getPlaceholderTargets(game.board, selected) : []),
    [selected, isMyTurn, game.board],
  );

  /* ---------- 저장 ---------- */
  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  });

  // 수를 두거나 대국이 끝나면 바로 저장
  const movesCount = game.moves.length;
  const initialMovesCount = useRef(initialGame.moves.length);
  useEffect(() => {
    if (movesCount === initialMovesCount.current && gameRef.current.status === "playing") return;
    save(gameRef.current);
  }, [movesCount, game.status, save]);

  // 진행 중에는 주기적으로 저장하고, 화면을 떠날 때도 저장 (시계 반영)
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => save(gameRef.current), AUTOSAVE_INTERVAL_MS);
    const flush = () => save(gameRef.current);
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [playing, save]);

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

  /* ---------- 엔진 차례 ---------- */
  const engineTurn = playing && game.turn === engineSide;
  useEffect(() => {
    if (!engineTurn) return;
    let cancelled = false;
    const startedAt = movesCount;
    engine
      .getBestMove({ board: gameRef.current.board, turn: engineSide }, gameRef.current.level)
      .then((move) => {
        if (cancelled) return;
        setGame((g) => (g.moves.length === startedAt && g.turn === engineSide ? playMove(g, move, Date.now()) : g));
      })
      .catch(() => {
        // 엔진이 수를 찾지 못하면 그대로 기다려요 (실제 엔진 단계에서 처리)
      });
    return () => {
      cancelled = true;
    };
  }, [engineTurn, engineSide, movesCount]);

  /* ---------- 사용자 동작 ---------- */
  const selectPoint = useCallback(
    (point: Point) => {
      if (!isMyTurn) return;
      const piece = pieceAt(game.board, point);

      if (selected) {
        if (isSamePoint(selected, point)) return setSelected(null);
        if (targets.some((t) => isSamePoint(t, point))) {
          setGame((g) => playMove(g, { from: selected, to: point }, Date.now()));
          return setSelected(null);
        }
      }
      setSelected(piece?.side === mySide ? point : null);
    },
    [isMyTurn, game.board, selected, targets, mySide],
  );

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
    isMyTurn,
    canUndo,
    selectPoint,
    undo,
    resign: giveUp,
  };
}
