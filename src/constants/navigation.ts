import { CircleHelp, ClockFading, House, Settings, type LucideIcon } from "lucide-react";
import { APP_PATHS } from "./routes";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  /** 모바일 하단 탭에 표시 */
  tab: boolean;
}

/** 헤더 · 하단 탭 IA (로그인 버튼은 헤더 우측에 나중에 추가) */
export const NAV_ITEMS: NavItem[] = [
  { label: "홈", path: APP_PATHS.home, icon: House, tab: true },
  { label: "기록", path: APP_PATHS.history, icon: ClockFading, tab: true },
  { label: "설정", path: APP_PATHS.settings, icon: Settings, tab: true },
  { label: "도움말", path: APP_PATHS.help, icon: CircleHelp, tab: false },
];
