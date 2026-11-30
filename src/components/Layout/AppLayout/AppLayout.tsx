import { Suspense } from "react";
import { Outlet, useMatch } from "react-router";
import styled from "styled-components";
import { APP_PATHS } from "@/constants";
import { media } from "@/styles";
import { Spinner } from "../../Spinner";
import { BottomTabs } from "../BottomTabs";
import { Header } from "../Header";

const Shell = styled.div`
  min-height: 100dvh;
`;

const Content = styled.main<{ $tabs: boolean }>`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 16px
    calc(${({ $tabs }) => ($tabs ? "var(--tabbar-height) + env(safe-area-inset-bottom) + 24px" : "16px")});

  ${media.md} {
    padding: 32px 24px 48px;
  }
`;

/** 기본 레이아웃: 데스크톱은 상단 헤더, 모바일은 하단 탭 (대국 중에는 탭을 숨겨요) */
export function AppLayout() {
  const isPlaying = !!useMatch(APP_PATHS.play);

  return (
    <Shell>
      <Header />
      <Content $tabs={!isPlaying}>
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </Content>
      {!isPlaying && <BottomTabs />}
    </Shell>
  );
}
