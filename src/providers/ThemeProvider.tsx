import { App as AntdApp, ConfigProvider } from "antd";
import koKR from "antd/locale/ko_KR";
import type { ReactNode } from "react";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import { GlobalStyle, antTheme, theme as styledTheme } from "@/styles";

/** 전역 스타일 · antd(ko_KR) · styled-components 테마 Provider */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <GlobalStyle />
      <ConfigProvider locale={koKR} theme={antTheme}>
        <AntdApp component={false}>
          <StyledThemeProvider theme={styledTheme}>{children}</StyledThemeProvider>
        </AntdApp>
      </ConfigProvider>
    </>
  );
}
