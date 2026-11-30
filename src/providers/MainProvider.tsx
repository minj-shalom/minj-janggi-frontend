import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { BrowserRouter } from "react-router";
import { queryClient } from "@/configs";
import { ThemeProvider } from "./ThemeProvider";

/** 전역 Provider (테마 · antd / styled-components · React Query · 라우터) */
export function MainProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{children}</BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
