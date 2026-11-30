import { axios, isApiError, type ApiResponse } from "@/configs";
import type { Game } from "@/domain/janggi";
import type { GameRepository } from "./types";

/** 한 번에 가져오는 대국 수 (서버 최대치) */
const LIST_LIMIT = 100;

/**
 * 서버(minj-janggi-backend)에 대국을 저장해요.
 * 저장할 때 서버가 수순을 장기 규칙대로 다시 재생해서 합법이 아니면 422 로 거부해요.
 */
export const apiGameRepository: GameRepository = {
  async saveGame(game) {
    await axios.put(`/games/${game.id}`, game);
  },
  async loadGame(id) {
    try {
      const response = await axios.get<ApiResponse<Game>>(`/games/${id}`);
      return response.data.data;
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },
  async listGames() {
    const response = await axios.get<ApiResponse<Game[]>>("/games", { params: { limit: LIST_LIMIT } });
    return response.data.data;
  },
  async deleteGame(id) {
    await axios.delete(`/games/${id}`);
  },
};
