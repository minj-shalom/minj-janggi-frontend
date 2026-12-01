import { Segmented, Switch } from "antd";
import styled from "styled-components";
import { settingsStore, useSettings, type BoardTheme, type PieceStyle } from "../store";

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  font-weight: 600;
  color: var(--text-title);
`;

/** 화면 설정 항목들 (설정 화면 · 대국 중 메뉴에서 같이 써요) */
export function SettingsForm() {
  const settings = useSettings();

  return (
    <>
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
    </>
  );
}
