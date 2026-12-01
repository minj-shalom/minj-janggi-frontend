import { axios, type ApiResponse } from "@/configs";
import { GET_POSITION_INFO_QUERY_KEY } from "@/constants";
import {
  lastMovePassed,
  type EndDetail,
  type Game,
  type GameResult,
  type Point,
  type Scores,
  type Side,
} from "@/domain/janggi";
import { queryOptions, useQuery } from "@tanstack/react-query";

/** 서버가 알려주는 국면 정보 */
export interface PositionInfo {
  turn: Side;
  /** 둘 차례인 쪽의 장이 장군인지 */
  inCheck: boolean;
  moveCount: number;
  /** 지금 점수 (처음 초 72 · 한 73.5) */
  scores: Scores;
  /** 규칙으로 대국이 끝난 국면이면 승자와 이유 (무승부는 없음) */
  end: (GameResult & { detail: EndDetail }) | null;
  /** 둘 수 있는 합법 수 (끝난 국면이면 비어 있음). 한수쉼은 pass: true 이고 from 과 to 가 같음 */
  moves: { from: Point; to: Point; pass: boolean }[];
}

/** 보드를 짧은 문자열로 (같은 국면이면 같은 값 - 쿼리 키용) */
const boardSignature = (game: Game): string =>
  game.board
    .map((row) => row.map((p) => (p ? `${p.side[0]}${p.kind[0]}${p.kind === "cannon" ? "n" : ""}` : "..")).join(""))
    .join("/");

/** 국면 정보 (합법 수 · 점수 · 종료 여부) - 서버의 장기 규칙으로 판정해요 */
export const getPositionInfo = async (game: Game): Promise<PositionInfo> => {
  const response = await axios.post<ApiResponse<PositionInfo>>("/rules/legal-moves", {
    board: game.board,
    turn: game.turn,
    moveCount: game.moves.length,
    lastMovePassed: lastMovePassed(game.moves),
    // 같은 국면을 3번 넘게 만드는 수를 막는 규칙 판정에 필요해요
    history: { initialBoard: game.initialBoard, moves: game.moves.map(({ from, to }) => ({ from, to })) },
  });
  return response.data.data;
};

export const getPositionInfoQueryOptions = (game: Game) => {
  return queryOptions({
    queryKey: [
      GET_POSITION_INFO_QUERY_KEY,
      boardSignature(game),
      game.turn,
      game.moves.length,
      lastMovePassed(game.moves),
      // 같은 국면 반복 제한은 수순에 따라 달라져요
      game.moves.map(({ from, to }) => `${from.file}${from.rank}${to.file}${to.rank}`).join(","),
    ],
    queryFn: () => getPositionInfo(game),
    // 같은 국면의 판정은 항상 같아서 다시 불러올 필요가 없어요 (무르기로 이전 국면으로 돌아가면 그대로 씀)
    staleTime: Infinity,
    gcTime: 5 * 60_000,
    retry: 1,
  });
};

/** 진행 중인 대국의 현재 국면 정보 */
export function useGetPositionInfo(game: Game) {
  return useQuery({
    ...getPositionInfoQueryOptions(game),
    enabled: game.status === "playing",
  });
}
