import { Button } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import styled from "styled-components";
import { Card, PageHeader } from "@/components";
import { playPath } from "@/constants";
import {
  LEVELS,
  SETUPS,
  SIDE_LABELS,
  DEFAULT_TIME_CONTROL,
  createGame,
  type Level,
  type SetupId,
  type Side,
} from "@/domain/janggi";
import { useSettings } from "@/features/settings/store";
import { useSaveGame } from "../api";
import { PieceIcon, OptionGroup, SetupPreview } from "../components";

const Form = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
  margin: 0 auto;
`;

const Rule = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--text-mid);
  line-height: 1.55;

  li {
    position: relative;
    padding-left: 14px;
  }
  li::before {
    content: "";
    position: absolute;
    top: 0.7em;
    left: 2px;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--accent);
  }
  b {
    color: var(--text-strong);
  }
`;

const randomSetup = (): SetupId => SETUPS[Math.floor(Math.random() * SETUPS.length)].id;

/** 대국 설정 (/new) */
export function NewGamePage() {
  const navigate = useNavigate();
  const { pieceStyle } = useSettings();
  const { mutateAsync: saveGame, isPending } = useSaveGame();
  const [level, setLevel] = useState<Level>("beginner");
  const [side, setSide] = useState<Side>("cho");
  const [setup, setSetup] = useState<SetupId>("MSSM");

  const start = async () => {
    const game = createGame({
      id: crypto.randomUUID(),
      now: Date.now(),
      level,
      mySide: side,
      mySetup: setup,
      opponentSetup: randomSetup(),
    });
    await saveGame(game);
    navigate(playPath(game.id));
  };

  return (
    <>
      <PageHeader title="새 대국" description="상대와 규칙을 고르고 시작하세요" />
      <Form>
        <Card title="난이도">
          <OptionGroup
            value={level}
            columns={4}
            onChange={setLevel}
            options={LEVELS.map((l) => ({ value: l.id, label: l.label, description: l.description }))}
          />
        </Card>
        <Card title="내 진영" description="초가 먼저 둬요">
          <OptionGroup<Side>
            value={side}
            onChange={setSide}
            options={[
              {
                value: "cho",
                image: <PieceIcon piece={{ side: "cho", kind: "general" }} pieceStyle={pieceStyle} size={64} />,
                label: `${SIDE_LABELS.cho} (청)`,
                description: "선공",
              },
              {
                value: "han",
                image: <PieceIcon piece={{ side: "han", kind: "general" }} pieceStyle={pieceStyle} size={64} />,
                label: `${SIDE_LABELS.han} (홍)`,
                description: "후공",
              },
            ]}
          />
        </Card>
        <Card title="상차림" description="상대는 무작위 상차림으로 시작해요">
          <OptionGroup
            value={setup}
            columns={2}
            onChange={setSetup}
            options={SETUPS.map((s) => ({
              value: s.id,
              image: <SetupPreview setupId={s.id} side={side} pieceStyle={pieceStyle} />,
              label: s.label,
            }))}
          />
        </Card>
        <Card title="제한 시간" description="모든 대국에 같은 시간 규칙이 적용돼요">
          <Rule>
            <li>
              한 쪽당 <b>{DEFAULT_TIME_CONTROL.mainSeconds / 60}분</b>이 주어져요
            </li>
            <li>
              본시간을 다 쓰면{" "}
              <b>
                {DEFAULT_TIME_CONTROL.byoyomiSeconds}초 초읽기 {DEFAULT_TIME_CONTROL.byoyomiPeriods}회
              </b>
              가 시작돼요
            </li>
            <li>초읽기 시간 안에 두면 횟수가 줄지 않고, 넘기면 1회씩 줄어요</li>
            <li>초읽기를 모두 쓰면 시간패예요</li>
          </Rule>
        </Card>
        <div>
          <Button type="primary" size="large" block loading={isPending} onClick={start}>
            대국 시작
          </Button>
        </div>
      </Form>
    </>
  );
}
