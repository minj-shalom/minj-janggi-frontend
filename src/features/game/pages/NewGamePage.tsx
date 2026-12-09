import { App, Button } from "antd";
import { Shuffle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import styled from "styled-components";
import { Card, PageHeader } from "@/components";
import { getErrorMessage } from "@/configs";
import { playPath } from "@/constants";
import {
  LEVELS,
  SETUPS,
  SIDE_LABELS,
  opponentOf,
  DEFAULT_TIME_CONTROL,
  createGame,
  type Level,
  type SetupId,
  type Side,
  type TimeControl,
  GAME_MOVE_LIMIT,
  LOW_SCORE_LIMIT,
  PIECE_POINTS,
} from "@/domain/janggi";
import { useSettings } from "@/features/settings/store";
import { useSaveGame } from "../api";
import { PieceIcon, OptionGroup, SetupPreview, TimeControlPicker } from "../components";
import { createUuid } from "@/utils";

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

const ResetTime = styled(Button)`
  align-self: flex-start;
  margin-top: 8px;
  padding: 0;
`;

const randomSetup = (): SetupId => SETUPS[Math.floor(Math.random() * SETUPS.length)].id;

/** 컴퓨터 상차림 선택값 - "random" 이면 대국을 시작할 때 하나를 뽑아요 */
type OpponentSetupChoice = SetupId | "random";

const RandomMark = styled.span`
  display: flex;
  align-items: center;
  height: 40px;
  color: #5c4320;
`;

/** 대국 설정 (/new) */
export function NewGamePage() {
  const navigate = useNavigate();
  const { pieceStyle } = useSettings();
  const { message } = App.useApp();
  const { mutateAsync: saveGame, isPending } = useSaveGame();
  const [level, setLevel] = useState<Level>("beginner");
  const [side, setSide] = useState<Side>("cho");
  const [setup, setSetup] = useState<SetupId>("MSMS");
  const [opponentSetup, setOpponentSetup] = useState<OpponentSetupChoice>("random");
  const opponentSide = opponentOf(side);
  const [timeControl, setTimeControl] = useState<TimeControl>(DEFAULT_TIME_CONTROL);
  const isDefaultTime = (Object.keys(DEFAULT_TIME_CONTROL) as (keyof TimeControl)[]).every(
    (key) => timeControl[key] === DEFAULT_TIME_CONTROL[key],
  );

  const start = async () => {
    const game = createGame({
      id: createUuid(),
      now: Date.now(),
      level,
      mySide: side,
      mySetup: setup,
      timeControl,
      opponentSetup: opponentSetup === "random" ? randomSetup() : opponentSetup,
    });
    try {
      await saveGame(game);
    } catch (error) {
      // 서버에 대국을 만들지 못했으면(서버 꺼짐 등) 이동하지 않고 이유를 알려줘요
      message.error(`대국을 시작하지 못했어요. ${getErrorMessage(error)}`);
      return;
    }
    navigate(playPath(game.id));
  };

  return (
    <>
      <PageHeader title="새 대국" description="상대와 규칙을 고르고 시작하세요" />
      <Form>
        <Card title="난이도">
          <OptionGroup
            value={level}
            columns={LEVELS.length}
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
        <Card title="내 상차림">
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
        <Card title="컴퓨터 상차림" description="그림은 대국 화면에서 보이는 순서예요 (이름은 컴퓨터 기준)">
          <OptionGroup<OpponentSetupChoice>
            value={opponentSetup}
            columns={2}
            onChange={setOpponentSetup}
            options={[
              {
                value: "random",
                image: (
                  <RandomMark>
                    <Shuffle size={32} aria-hidden />
                  </RandomMark>
                ),
                label: "무작위",
                description: "대국을 시작할 때 하나를 골라요",
                wide: true,
              },
              ...SETUPS.map((s) => ({
                value: s.id,
                image: <SetupPreview setupId={s.id} side={opponentSide} pieceStyle={pieceStyle} facing />,
                label: s.label,
              })),
            ]}
          />
        </Card>
        <Card title="제한 시간" description="양쪽에 똑같이 적용돼요 (기본 5분 + 초읽기 30초 3회)">
          <TimeControlPicker value={timeControl} onChange={setTimeControl} />
          <Rule>
            <li>
              한 쪽당 <b>{timeControl.mainSeconds / 60}분</b>이 주어져요
            </li>
            <li>
              본시간을 다 쓰면{" "}
              <b>
                {timeControl.byoyomiSeconds}초 초읽기 {timeControl.byoyomiPeriods}회
              </b>
              가 시작돼요
            </li>
            <li>초읽기 시간 안에 두면 횟수가 줄지 않고, 넘기면 1회씩 줄어요</li>
            <li>초읽기를 모두 쓰면 시간패예요</li>
          </Rule>
          {!isDefaultTime && (
            <ResetTime type="link" onClick={() => setTimeControl(DEFAULT_TIME_CONTROL)}>
              기본 시간으로 되돌리기
            </ResetTime>
          )}
        </Card>
        <Card title="대국 규칙" description="점수로 승부를 가려요 (무승부는 없어요)">
          <Rule>
            <li>
              처음에 <b>초 72점</b> · <b>한 73.5점</b>(후공 덤 1.5점)이고, 기물을 잃을 때마다 점수가 깎여요
            </li>
            <li>
              기물 점수: 졸 {PIECE_POINTS.soldier} · 사 {PIECE_POINTS.guard} · 상 {PIECE_POINTS.elephant} · 마{" "}
              {PIECE_POINTS.horse} · 포 {PIECE_POINTS.cannon} · 차 {PIECE_POINTS.chariot}점 (초 · 한 같아요)
            </li>
            <li>
              어느 한 쪽이 <b>{LOW_SCORE_LIMIT}점 이하</b>가 되면 그 쪽이 한 수 더 두고 점수로 승부해요. 그 수가 상대의 기물을 잡으면 상대도 한 수 더 둬요
            </li>
            <li>
              최대 <b>{GAME_MOVE_LIMIT}수</b>까지 둘 수 있고, 도달하면 점수로 승부해요
            </li>
            <li>
              한수쉼은 장군이 아니면 할 수 있지만, <b>점수가 뒤진 채 쉬면 패배</b>해요
            </li>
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
