/** styled-components 테마 (반응형 breakpoint 등) */
export const theme = {
  breakpoints: { sm: 640, md: 768, lg: 1024, xl: 1280 },
} as const;

/** 미디어 쿼리 헬퍼 (min-width 기준) */
export const media = {
  sm: `@media (min-width: ${theme.breakpoints.sm}px)`,
  md: `@media (min-width: ${theme.breakpoints.md}px)`,
  lg: `@media (min-width: ${theme.breakpoints.lg}px)`,
  xl: `@media (min-width: ${theme.breakpoints.xl}px)`,
} as const;

/** 미디어 쿼리 헬퍼 (max-width 기준) */
export const mediaDown = {
  sm: `@media (max-width: ${theme.breakpoints.sm - 1}px)`,
  md: `@media (max-width: ${theme.breakpoints.md - 1}px)`,
  lg: `@media (max-width: ${theme.breakpoints.lg - 1}px)`,
} as const;
