import { useEffect } from "react";
import { APP_META } from "@/constants";

/** 브라우저 탭 제목 설정 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_META.serviceName}` : APP_META.serviceName;
  }, [title]);
}
