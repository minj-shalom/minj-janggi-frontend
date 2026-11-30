import { randomEngine } from "./randomEngine";

export * from "./types";

/** 앱에서 쓰는 엔진 (구현체를 바꾸려면 여기만 교체) */
export const engine = randomEngine;
