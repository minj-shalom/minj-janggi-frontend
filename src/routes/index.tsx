import { Link, Route, Routes } from "react-router";
import { AppLayout, EmptyState } from "@/components";
import { APP_PATHS } from "@/constants";
import { lazyImport } from "@/utils";

const { HomePage } = lazyImport(() => import("@/features/home"), "HomePage");
const { NewGamePage } = lazyImport(() => import("@/features/game"), "NewGamePage");
const { PlayPage } = lazyImport(() => import("@/features/game"), "PlayPage");
const { HistoryPage } = lazyImport(() => import("@/features/history"), "HistoryPage");
const { ReplayPage } = lazyImport(() => import("@/features/replay"), "ReplayPage");
const { SettingsPage } = lazyImport(() => import("@/features/settings"), "SettingsPage");
const { HelpPage } = lazyImport(() => import("@/features/help"), "HelpPage");

function NotFoundPage() {
  return (
    <EmptyState
      title="페이지를 찾을 수 없어요"
      description="주소가 올바른지 확인해 주세요."
      action={<Link to={APP_PATHS.home}>홈으로</Link>}
    />
  );
}

/** URL 기반 라우팅 */
export function MainRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path={APP_PATHS.newGame} element={<NewGamePage />} />
        <Route path={APP_PATHS.play} element={<PlayPage />} />
        <Route path={APP_PATHS.history} element={<HistoryPage />} />
        <Route path={APP_PATHS.replay} element={<ReplayPage />} />
        <Route path={APP_PATHS.settings} element={<SettingsPage />} />
        <Route path={APP_PATHS.help} element={<HelpPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
