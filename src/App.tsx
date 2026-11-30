import { useEffect } from "react";
import { settingsStore } from "./features/settings/store";
import { MainProvider } from "./providers";
import { MainRoutes } from "./routes";

export function App() {
  // 서버에 저장된 화면 설정을 가져와요 (처음 열면 게스트 계정도 함께 만들어져요)
  useEffect(() => {
    void settingsStore.hydrate();
  }, []);

  return (
    <MainProvider>
      <MainRoutes />
    </MainProvider>
  );
}
