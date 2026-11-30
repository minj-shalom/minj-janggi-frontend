import { HAN_KOMI, LOW_SCORE_LIMIT, PIECE_POINTS } from "./constants";
import type { Board, EndDetail, Game, Scores, Side } from "./types";

/** 남은 기물의 점수 (한은 덤 1.5점 포함). 처음에는 초 72점 · 한 73.5점이고 기물을 잃을 때마다 깎여요 */
export function getScores(board: Board): Scores {
  const scores: Scores = { cho: 0, han: HAN_KOMI };
  for (const row of board) {
    for (const piece of row) {
      if (piece) scores[piece.side] += PIECE_POINTS[piece.kind];
    }
  }
  return scores;
}

/** 점수 표시 (72 → "72", 73.5 → "73.5") */
export const formatScore = (score: number): string => (Number.isInteger(score) ? String(score) : score.toFixed(1));

/** 점수가 앞선 진영 (한의 덤 때문에 동점은 없어요) */
export const getScoreLeader = (scores: Scores): Side => (scores.cho > scores.han ? "cho" : "han");

/**
 * 점수로 끝난 대국(reason: score)이 어떤 이유였는지 (결과 화면 설명용).
 * 서버의 판정 순서(10점 이하 → 200수)와 같아요.
 */
export function getScoreEndDetail(game: Game): Extract<EndDetail, "low_score" | "move_limit"> {
  const scores = getScores(game.board);
  return scores.cho <= LOW_SCORE_LIMIT || scores.han <= LOW_SCORE_LIMIT ? "low_score" : "move_limit";
}
