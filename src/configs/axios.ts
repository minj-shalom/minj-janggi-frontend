import Axios, { AxiosError } from "axios";
import { STORAGE_KEYS } from "@/constants/app";
import { env } from "./env";
import { readStorage, writeStorage } from "./localStorage";

declare module "axios" {
  interface AxiosRequestConfig {
    /** true 면 게스트 토큰을 붙이지 않고 401 재시도도 하지 않음 (게스트 만들기) */
    skipAuth?: boolean;
    /** 게스트 토큰을 새로 받은 뒤 다시 보낸 요청인지 (무한 재시도 방지) */
    retried?: boolean;
  }
}

/** 백엔드 호출용 axios 인스턴스 */
export const axios = Axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20_000,
  headers: { "Content-Type": "application/json" },
});

/* ---------------- 오류 ---------------- */

/** 서버 오류 응답 (code = 서버의 errorDesc, 화면에서 분기하는 오류 코드) */
export class ApiError extends Error {
  readonly status: number;
  /** 서버의 errorDesc (예: INVALID_GAME) - 서버에 연결하지 못하면 NETWORK_ERROR */
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

interface ErrorBody {
  errorDesc?: string;
  message?: string | string[];
}

function toApiError(error: AxiosError<ErrorBody>): ApiError {
  if (!error.response) return new ApiError(0, "NETWORK_ERROR", "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.");
  const { status, data } = error.response;
  const message = Array.isArray(data?.message) ? data.message.join(", ") : (data?.message ?? "");
  return new ApiError(status, data?.errorDesc ?? "UNKNOWN_ERROR", message || "요청을 처리하지 못했어요.");
}

/** 화면에 보여줄 오류 메시지 */
export const getErrorMessage = (error: unknown): string =>
  isApiError(error) ? error.message : error instanceof Error ? error.message : "알 수 없는 오류가 생겼어요.";

/* ---------------- 게스트 토큰 ---------------- */

let pendingGuest: Promise<string> | null = null;

/**
 * 게스트 토큰을 돌려줘요. 없으면 서버에서 게스트를 만들어 브라우저에 보관해요.
 * (여러 요청이 동시에 토큰을 요구해도 게스트는 한 번만 만들어요)
 */
export function getGuestToken(): Promise<string> {
  const stored = readStorage<string | null>(STORAGE_KEYS.guestToken, null);
  if (stored) return Promise.resolve(stored);
  pendingGuest ??= Axios.post<{ data: { token: string } }>(`${env.apiBaseUrl}/users/guest`)
    .then((res) => {
      const token = res.data.data.token;
      writeStorage(STORAGE_KEYS.guestToken, token);
      return token;
    })
    .catch((error: AxiosError<ErrorBody>) => {
      throw toApiError(error);
    })
    .finally(() => {
      pendingGuest = null;
    });
  return pendingGuest;
}

const clearGuestToken = () => window.localStorage.removeItem(STORAGE_KEYS.guestToken);

axios.interceptors.request.use(async (config) => {
  if (config.skipAuth) return config;
  config.headers.set("Authorization", `Bearer ${await getGuestToken()}`);
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorBody>) => {
    const config = error.config;
    // 서버가 모르는 게스트 토큰이면(DB 초기화 등) 새 게스트를 만들어 한 번만 다시 보냄
    if (config && !config.skipAuth && !config.retried && error.response?.data?.errorDesc === "INVALID_GUEST_TOKEN") {
      clearGuestToken();
      config.retried = true;
      return axios(config);
    }
    throw toApiError(error);
  },
);

/** 응답 본문의 공통 형식 */
export interface ApiResponse<T> {
  data: T;
  message: string;
}
