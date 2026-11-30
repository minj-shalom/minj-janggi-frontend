import { createGlobalStyle } from "styled-components";
import reset from "styled-reset";
import { GlobalColorStyles } from "./GlobalColorStyles";

export const GlobalStyle = createGlobalStyle`
  ${reset}
  ${GlobalColorStyles}

  :root {
    --font-family: "Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif;
    color-scheme: light;
  }

  *, *::before, *::after {
    box-sizing: border-box;
    word-break: keep-all;
    overflow-wrap: break-word;
  }

  html {
    -webkit-text-size-adjust: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  body {
    font-family: var(--font-family);
    font-size: 15px;
    line-height: 1.5;
    color: var(--text-title);
    background: var(--bg-page);
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
    overscroll-behavior-y: none;
  }

  #root {
    min-height: 100dvh;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button {
    font-family: inherit;
    cursor: pointer;
  }

  ul, ol {
    list-style: none;
  }

  .ant-modal ol { list-style: decimal; }
  .ant-modal ul { list-style: disc; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
