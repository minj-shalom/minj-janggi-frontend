import { NavLink } from "react-router";
import styled from "styled-components";
import { APP_PATHS, NAV_ITEMS } from "@/constants";
import { media } from "@/styles";

const Root = styled.nav`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  display: flex;
  height: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 2px solid var(--accent);
  background: var(--ink);

  ${media.md} {
    display: none;
  }
`;

const Tab = styled(NavLink)`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 600;
  color: #a8997f;

  &.active {
    color: #f3d594;
  }
`;

/** 모바일 하단 탭 (홈 / 기록 / 설정) */
export function BottomTabs() {
  return (
    <Root>
      {NAV_ITEMS.filter((item) => item.tab).map(({ label, path, icon: Icon }) => (
        <Tab key={path} to={path} end={path === APP_PATHS.home}>
          <Icon size={22} />
          {label}
        </Tab>
      ))}
    </Root>
  );
}
