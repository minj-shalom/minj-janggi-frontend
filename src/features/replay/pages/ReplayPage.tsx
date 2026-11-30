import { Hourglass } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components";

/** 복기 (/replay/:id) - 2단계에서 구현해요 */
export function ReplayPage() {
  return (
    <>
      <PageHeader title="복기" />
      <Card>
        <EmptyState
          icon={Hourglass}
          title="준비 중이에요"
          description="수순을 한 수씩 되짚어 볼 수 있게 만들 예정이에요."
        />
      </Card>
    </>
  );
}
