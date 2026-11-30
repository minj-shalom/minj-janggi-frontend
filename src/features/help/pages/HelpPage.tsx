import { Hourglass } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components";

/** 도움말 (/help) - 2단계에서 구현해요 */
export function HelpPage() {
  return (
    <>
      <PageHeader title="도움말" />
      <Card>
        <EmptyState
          icon={Hourglass}
          title="준비 중이에요"
          description="장기 규칙과 기물 이동 방법을 안내할 예정이에요."
        />
      </Card>
    </>
  );
}
