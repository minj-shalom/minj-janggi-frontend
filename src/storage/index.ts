import { localStorageGameRepository } from "./localStorageRepository";

export * from "./types";

/** 앱에서 쓰는 저장소 (구현체를 바꾸려면 여기만 교체) */
export const gameRepository = localStorageGameRepository;
