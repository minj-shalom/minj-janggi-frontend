import { css } from "styled-components";

/**
 * 색상 토큰 - 한지(바탕) · 먹(글자, 주 버튼) · 금색(강조) · 목재(보드).
 * 초(청) / 한(홍) 진영 색은 기물과 같은 색을 써요.
 */
export const GlobalColorStyles = css`
  :root {
    /* 먹 (주 버튼 · 선택) */
    --primary: #3a2a1c;
    --primary-hover: #52402d;
    --primary-soft: #f5e8c9;
    --primary-ring: rgba(185, 138, 62, 0.35);

    /* 금색 (강조) */
    --accent: #b98a3e;
    --accent-strong: #8f6522;
    --accent-soft: #f5e8c9;

    --success: #2f8a57;
    --danger: #c8382d;
    --warning: #b9770e;

    /* 한지 바탕 */
    --bg-page: #f4eee0;
    --bg-card: #fffcf5;
    --bg-card-hover: #faf4e6;
    --bg-subtle: #efe6d2;
    --bg-sunken: #f8f1e1;
    --bg-overlay: rgba(30, 20, 10, 0.55);

    /* 짙은 면 (헤더 · 히어로) */
    --ink: #2a1f15;
    --ink-soft: #3a2c1e;

    --border: #e6dcc6;
    --border-strong: #d3c4a5;

    --text-strong: #241a10;
    --text-title: #3a2e22;
    --text-mid: #5b4c3a;
    --text-muted: #85745e;
    --text-faint: #a89980;

    /* 진영 색 */
    --cho: #1d5fc0;
    --cho-soft: #e3ecf9;
    --han: #c8382d;
    --han-soft: #f9e6e3;

    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 14px;

    --shadow-card: 0 1px 2px rgba(58, 36, 16, 0.06), 0 4px 14px rgba(58, 36, 16, 0.05);

    --header-height: 60px;
    --tabbar-height: 62px;
  }

  ::selection {
    background: var(--primary-ring);
  }
`;
