import { Hourglass } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components";

/** 설정 (/settings) - 2단계에서 구현해요 (소리 · 기물 스타일 · 보드 테마 · 이동 힌트) */
export function SettingsPage() {
  return (
    <>
      <PageHeader title="설정" />
      <Card>
        <EmptyState
          icon={Hourglass}
          title="준비 중이에요"
          description="소리, 기물 표기, 보드 테마, 이동 힌트를 여기서 바꿀 수 있게 만들 예정이에요. (지금은 대국 중 메뉴에서 바꿀 수 있어요)"
        />
      </Card>
    </>
  );
}
