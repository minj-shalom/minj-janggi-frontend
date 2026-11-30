import { DELETE_GAME_MUTATE_KEY, GET_GAME_LIST_QUERY_KEY } from "@/constants";
import { gameRepository } from "@/storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const deleteGame = (id: string) => gameRepository.deleteGame(id);

/** 대국 삭제 */
export const useDeleteGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [DELETE_GAME_MUTATE_KEY],
    mutationFn: deleteGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [GET_GAME_LIST_QUERY_KEY] }),
  });
};
