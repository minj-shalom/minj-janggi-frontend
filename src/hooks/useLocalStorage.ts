import { useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/configs";

/** 로컬스토리지 동기화 상태 훅 (초기값 lazy 로드, 값 변경 시 자동 저장) */
export function useLocalStorage<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() =>
    readStorage<T>(key, typeof initialValue === "function" ? (initialValue as () => T)() : initialValue),
  );

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
