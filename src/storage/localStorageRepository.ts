import { readStorage, writeStorage } from "@/configs";
import { STORAGE_KEYS } from "@/constants";
import { isGame, type Game } from "@/domain/janggi";
import type { GameRepository } from "./types";

/** 브라우저에 보관하는 대국 최대 개수 (오래된 기록부터 지워요) */
const MAX_GAMES = 100;

const readGames = (): Game[] => readStorage<unknown[]>(STORAGE_KEYS.games, []).filter(isGame);

export const localStorageGameRepository: GameRepository = {
  async saveGame(game) {
    const others = readGames().filter((g) => g.id !== game.id);
    const next = [game, ...others].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, MAX_GAMES);
    if (!writeStorage(STORAGE_KEYS.games, next)) throw new Error("대국을 저장하지 못했어요");
  },
  async loadGame(id) {
    return readGames().find((g) => g.id === id) ?? null;
  },
  async listGames() {
    return readGames().sort((a, b) => b.updatedAt - a.updatedAt);
  },
  async deleteGame(id) {
    writeStorage(
      STORAGE_KEYS.games,
      readGames().filter((g) => g.id !== id),
    );
  },
};
