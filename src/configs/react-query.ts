import { QueryClient, type DefaultOptions } from "@tanstack/react-query";

export const queryConfig: DefaultOptions = {
  queries: {
    refetchOnWindowFocus: false,
    // 데이터가 같은 브라우저(localStorage)에 있어서 항상 최신으로 읽어요
    staleTime: 0,
    retry: false,
  },
};

/** 앱 전체에서 공유하는 QueryClient */
export const queryClient = new QueryClient({ defaultOptions: queryConfig });
