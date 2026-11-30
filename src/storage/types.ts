import type { Game } from "@/domain/janggi";

/**
 * 대국 저장소 인터페이스.
 * 지금은 서버 API 구현이에요. 다른 구현으로 바꿔 끼울 수 있어요.
 */
export interface GameRepository {
  saveGame(game: Game): Promise<void>;
  loadGame(id: string): Promise<Game | null>;
  /** 최근에 둔 순서 (updatedAt 내림차순) */
  listGames(): Promise<Game[]>;
  deleteGame(id: string): Promise<void>;
}
