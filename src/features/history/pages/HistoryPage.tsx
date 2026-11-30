import { Hourglass } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components";

/** 기록 (/history) - 2단계에서 구현해요 */
export function HistoryPage() {
  return (
    <>
      <PageHeader title="기록" />
      <Card>
        <EmptyState icon={Hourglass} title="준비 중이에요" description="지난 대국 목록이 여기에 들어와요." />
      </Card>
    </>
  );
}
