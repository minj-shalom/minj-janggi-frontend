/** 환경변수 (Vite 는 VITE_ 접두사만 노출) */
/** 백엔드 주소 - 끝의 /api 는 붙이지 않습니다 (예: http://localhost:4001). 로컬 개발의 기본값은 docker compose 의 백엔드 주소예요. */
const apiEndpoint = ((import.meta.env.VITE_API_ENDPOINT as string | undefined) || "http://localhost:4001").replace(
  /\/+$/,
  "",
);

export const env = {
  apiEndpoint,
  apiBaseUrl: `${apiEndpoint}/api`,
} as const;
