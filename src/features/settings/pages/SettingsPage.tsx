import { Button } from "antd";
import { RotateCcw } from "lucide-react";
import styled from "styled-components";
import { Card, PageHeader } from "@/components";
import { SettingsForm } from "../components/SettingsForm";
import { DEFAULT_SETTINGS, settingsStore } from "../store";

const Layout = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
  margin: 0 auto;
`;

const Note = styled.p`
  font-size: 13px;
  color: var(--text-muted);
`;

/** 설정 (/settings) - 기물 표기 · 보드 색 · 이동 힌트 */
export function SettingsPage() {
  return (
    <>
      <PageHeader title="설정" description="바꾸면 바로 적용되고, 같은 게스트 계정에 저장돼요." />
      <Layout>
        <Card>
          <SettingsForm />
        </Card>
        <Button icon={<RotateCcw size={16} />} onClick={() => settingsStore.update(DEFAULT_SETTINGS)}>
          기본값으로 되돌리기
        </Button>
        <Note>기록은 이 브라우저의 게스트 계정에 저장돼요. 브라우저 데이터를 지우면 이어볼 수 없어요.</Note>
      </Layout>
    </>
  );
}
