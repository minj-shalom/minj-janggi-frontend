import { getErrorMessage } from "@/configs";
import { GET_GAME_LIST_QUERY_KEY, SAVE_GAME_MUTATE_KEY } from "@/constants";
import type { Game } from "@/domain/janggi";
import { gameRepository } from "@/storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";

const saveGame = (game: Game) => gameRepository.saveGame(game);

/** 대국 저장 - 목록은 다시 불러오도록 표시하고, 서버가 거부하면(규칙에 맞지 않는 수 등) 알려줘요 */
export const useSaveGame = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [SAVE_GAME_MUTATE_KEY],
    mutationFn: saveGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [GET_GAME_LIST_QUERY_KEY] }),
    // 같은 오류가 반복돼도 알림이 쌓이지 않게 key 를 고정해요
    onError: (error) =>
      message.error({ key: "save-game-error", content: `대국을 저장하지 못했어요. ${getErrorMessage(error)}` }),
  });
};
