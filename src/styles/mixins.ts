import { css } from "styled-components";

/** 한 줄 말줄임 */
export const ellipsis = css`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

/** 카드 기본 외형 - 한지 면 + 옅은 테두리와 그림자 */
export const cardSurface = css`
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
`;
