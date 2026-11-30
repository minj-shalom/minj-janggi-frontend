/** 앱 경로 (헤더 · 하단 탭 · 라우터가 함께 사용) */
export const APP_PATHS = {
  home: "/",
  newGame: "/new",
  play: "/play/:id",
  history: "/history",
  replay: "/replay/:id",
  settings: "/settings",
  help: "/help",
} as const;

export const playPath = (id: string) => `/play/${id}`;
export const replayPath = (id: string) => `/replay/${id}`;
