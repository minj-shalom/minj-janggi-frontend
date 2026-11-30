import { GET_GAME_LIST_QUERY_KEY, SAVE_GAME_MUTATE_KEY } from "@/constants";
import type { Game } from "@/domain/janggi";
import { gameRepository } from "@/storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const saveGame = (game: Game) => gameRepository.saveGame(game);

/** 대국 저장 - 목록은 다시 불러오도록 표시해요 */
export const useSaveGame = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [SAVE_GAME_MUTATE_KEY],
    mutationFn: saveGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [GET_GAME_LIST_QUERY_KEY] }),
  });
};
