/** 환경변수 (Vite 는 VITE_ 접두사만 노출) */
export const env = {
  /** 나중에 서버 API 저장소로 바꿀 때 사용할 주소 (끝의 / 제외) */
  apiEndpoint: ((import.meta.env.VITE_API_ENDPOINT as string | undefined) ?? "").replace(/\/+$/, ""),
} as const;
