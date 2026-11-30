import { Button, Modal, Segmented, Switch } from "antd";
import styled from "styled-components";
import { settingsStore, useSettings, type BoardTheme, type PieceStyle } from "@/features/settings/store";

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  font-weight: 600;
  color: var(--text-title);
`;

interface GameMenuModalProps {
  open: boolean;
  onClose: () => void;
  onHome: () => void;
}

/** 대국 중 메뉴 (보기 설정 · 홈으로) */
export function GameMenuModal({ open, onClose, onHome }: GameMenuModalProps) {
  const settings = useSettings();

  return (
    <Modal open={open} onCancel={onClose} footer={null} centered width={360} title="메뉴">
      <Row>
        기물 표기
        <Segmented<PieceStyle>
          value={settings.pieceStyle}
          options={[
            { label: "한자", value: "hanja" },
            { label: "한글", value: "hangul" },
          ]}
          onChange={(pieceStyle) => settingsStore.update({ pieceStyle })}
        />
      </Row>
      <Row>
        보드 색
        <Segmented<BoardTheme>
          value={settings.boardTheme}
          options={[
            { label: "나무", value: "wood" },
            { label: "종이", value: "paper" },
          ]}
          onChange={(boardTheme) => settingsStore.update({ boardTheme })}
        />
      </Row>
      <Row>
        이동 힌트
        <Switch checked={settings.moveHints} onChange={(moveHints) => settingsStore.update({ moveHints })} />
      </Row>
      <Button size="large" block style={{ marginTop: 12 }} onClick={onHome}>
        홈으로 (대국은 저장돼요)
      </Button>
    </Modal>
  );
}
