import { useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "@/configs";
import { STORAGE_KEYS } from "@/constants";

export type PieceStyle = "hanja" | "hangul";
export type BoardTheme = "wood" | "paper";

export interface AppSettings {
  sound: boolean;
  pieceStyle: PieceStyle;
  boardTheme: BoardTheme;
  moveHints: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = { sound: true, pieceStyle: "hanja", boardTheme: "wood", moveHints: true };

/** 화면 선호 설정 (이 브라우저에만 저장) */
let settings: AppSettings = { ...DEFAULT_SETTINGS, ...readStorage<Partial<AppSettings>>(STORAGE_KEYS.settings, {}) };
const listeners = new Set<() => void>();

export const settingsStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => settings,
  update(patch: Partial<AppSettings>) {
    settings = { ...settings, ...patch };
    writeStorage(STORAGE_KEYS.settings, settings);
    listeners.forEach((l) => l());
  },
};

export const useSettings = () => useSyncExternalStore(settingsStore.subscribe, settingsStore.getSnapshot);
