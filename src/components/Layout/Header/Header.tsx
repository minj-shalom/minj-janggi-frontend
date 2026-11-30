import { NavLink } from "react-router";
import styled from "styled-components";
import { APP_META, APP_PATHS, NAV_ITEMS } from "@/constants";
import { media } from "@/styles";

const Root = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  display: none;
  height: var(--header-height);
  background: var(--ink);
  border-bottom: 2px solid var(--accent);

  ${media.md} {
    display: block;
  }
`;

const Inner = styled.div`
  display: flex;
  align-items: center;
  gap: 32px;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
`;

const Brand = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #f5ecd9;
`;

/** 장기 기물(팔각형) 모양 로고 */
const BrandMark = styled.span`
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 18px;
  font-weight: 800;
  color: var(--han);
  background: #f8ecce;
  clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
  box-shadow: inset 0 0 0 2px var(--accent);
`;

const Nav = styled.nav`
  display: flex;
  gap: 4px;
  flex: 1;
`;

const Item = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--radius-md);
  font-weight: 600;
  color: #bfae92;
  transition:
    background 0.15s ease,
    color 0.15s ease;

  &:hover {
    color: #f5ecd9;
    background: rgba(255, 255, 255, 0.07);
  }
  &.active {
    color: #f3d594;
    background: rgba(255, 255, 255, 0.1);
  }
`;

/** 나중에 로그인 버튼이 들어갈 자리 (지금은 비워둬요) */
const AuthSlot = styled.div`
  min-width: 80px;
`;

/** 데스크톱 상단 헤더 */
export function Header() {
  return (
    <Root>
      <Inner>
        <Brand to={APP_PATHS.home}>
          <BrandMark>將</BrandMark>
          {APP_META.serviceName}
        </Brand>
        <Nav>
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <Item key={path} to={path} end={path === APP_PATHS.home}>
              <Icon size={18} />
              {label}
            </Item>
          ))}
        </Nav>
        <AuthSlot data-slot="auth" />
      </Inner>
    </Root>
  );
}
