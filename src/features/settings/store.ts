import { useSyncExternalStore } from "react";
import { axios, readStorage, writeStorage, type ApiResponse } from "@/configs";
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

/**
 * 화면 선호 설정. 바로 반영하려고 브라우저에도 저장하고, 서버(내 게스트 계정)에도 함께 저장해서
 * 다른 브라우저에서 같은 게스트로 들어와도 이어져요.
 */
let settings: AppSettings = { ...DEFAULT_SETTINGS, ...readStorage<Partial<AppSettings>>(STORAGE_KEYS.settings, {}) };
const listeners = new Set<() => void>();

function apply(next: AppSettings) {
  settings = next;
  writeStorage(STORAGE_KEYS.settings, settings);
  listeners.forEach((l) => l());
}

export const settingsStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => settings,
  /** 바꾼 항목을 바로 반영하고 서버에도 저장 (서버에 못 올려도 화면은 그대로 써요) */
  update(patch: Partial<AppSettings>) {
    apply({ ...settings, ...patch });
    axios.patch("/users/me/settings", patch).catch(() => undefined);
  },
  /** 서버에 저장된 설정을 가져와 반영 (앱을 열 때 한 번) */
  async hydrate() {
    try {
      const response = await axios.get<ApiResponse<AppSettings>>("/users/me/settings");
      apply({ ...DEFAULT_SETTINGS, ...response.data.data });
    } catch {
      // 서버에 연결하지 못하면 브라우저에 저장된 값을 그대로 써요
    }
  },
};

export const useSettings = () => useSyncExternalStore(settingsStore.subscribe, settingsStore.getSnapshot);
