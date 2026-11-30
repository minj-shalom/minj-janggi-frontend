/** 앱 기본 메타데이터 */
export const APP_META = {
  serviceName: "장기",
  description: "브라우저에서 두는 장기",
} as const;

/** 로컬스토리지 키 (대국은 서버에 저장하므로 화면 설정과 게스트 토큰만 브라우저에 둬요) */
export const STORAGE_KEYS = {
  settings: "minj-janggi:settings",
  /** 서버가 발급한 게스트 토큰 - 이 토큰으로 내 대국을 구분해요 */
  guestToken: "minj-janggi:guest-token",
} as const;
