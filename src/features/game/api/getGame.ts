import { GET_GAME_QUERY_KEY } from "@/constants";
import { gameRepository } from "@/storage";
import { queryOptions, useQuery } from "@tanstack/react-query";

/** 대국 한 판 */
export const getGame = (id: string) => gameRepository.loadGame(id);

export const getGameQueryOptions = (id: string) => {
  return queryOptions({
    queryKey: [GET_GAME_QUERY_KEY, id],
    queryFn: () => getGame(id),
    // 대국 화면은 진입할 때마다 저장된 최신 상태로 시작해요
    gcTime: 0,
  });
};

export function useGetGame(id: string) {
  return useQuery({
    ...getGameQueryOptions(id),
  });
}
