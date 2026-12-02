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
  const query = useQuery({
    ...getGameQueryOptions(id),
  });
  // 화면을 옮길 때 캐시에 남아 있던 옛 대국(예: 기권 전의 "진행 중" 상태)이 먼저 보이면, 복기 화면이 대국 화면으로 되돌아가고
  // 그 옛 상태가 다시 저장돼요. 이 화면에서 서버에 새로 받기 전까지는 불러오는 중으로 취급해요.
  return { ...query, isPending: query.isPending || !query.isFetchedAfterMount };
}
