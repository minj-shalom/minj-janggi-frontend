import type { ThemeConfig } from "antd";

const FONT_FAMILY =
  '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif';

/** antd 테마 - 먹색 주 버튼, 금색 강조, 한지 바탕, 작은 모서리 */
export const antTheme: ThemeConfig = {
  token: {
    fontFamily: FONT_FAMILY,
    colorPrimary: "#3a2a1c",
    colorSuccess: "#2f8a57",
    colorWarning: "#b9770e",
    colorError: "#c8382d",
    colorInfo: "#3a2a1c",
    colorBgBase: "#fffcf5",
    colorBgLayout: "#f4eee0",
    colorText: "#3a2e22",
    colorTextSecondary: "#5b4c3a",
    colorTextTertiary: "#85745e",
    colorBorder: "#d3c4a5",
    colorBorderSecondary: "#e6dcc6",
    borderRadius: 10,
    borderRadiusLG: 14,
    borderRadiusSM: 6,
    fontSize: 15,
    controlHeight: 44,
    controlHeightSM: 34,
    controlHeightLG: 52,
    boxShadow: "none",
    boxShadowSecondary: "0 10px 28px rgba(58, 36, 16, 0.18)",
  },
  components: {
    Button: {
      fontWeight: 600,
      primaryShadow: "none",
      defaultShadow: "none",
      dangerShadow: "none",
      defaultBg: "#fffcf5",
      defaultBorderColor: "#d3c4a5",
      defaultColor: "#5b4c3a",
      defaultHoverBg: "#faf4e6",
      defaultHoverBorderColor: "#b98a3e",
      defaultHoverColor: "#3a2a1c",
      defaultActiveBg: "#efe6d2",
      defaultActiveBorderColor: "#b98a3e",
      borderRadius: 10,
      paddingInline: 18,
    },
    Modal: { borderRadiusLG: 18, titleFontSize: 19, contentBg: "#fffcf5", headerBg: "#fffcf5" },
    Segmented: { trackBg: "#efe6d2", itemSelectedBg: "#fffcf5", trackPadding: 3, borderRadius: 10 },
    Switch: { colorPrimary: "#b98a3e", colorPrimaryHover: "#a67a31" },
  },
};
