import { GET_GAME_LIST_QUERY_KEY } from "@/constants";
import { gameRepository } from "@/storage";
import { queryOptions, useQuery } from "@tanstack/react-query";

/** 대국 목록 (최근 순) */
export const getGameList = () => gameRepository.listGames();

export const getGameListQueryOptions = () => {
  return queryOptions({
    queryKey: [GET_GAME_LIST_QUERY_KEY],
    queryFn: getGameList,
  });
};

export function useGetGameList() {
  return useQuery({
    ...getGameListQueryOptions(),
  });
}
