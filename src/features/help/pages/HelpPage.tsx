import styled from "styled-components";
import { Card, PageHeader } from "@/components";
import {
  GAME_MOVE_LIMIT,
  HAN_KOMI,
  LOW_SCORE_LIMIT,
  PIECE_NAMES,
  PIECE_POINTS,
  SETUPS,
  type PieceKind,
} from "@/domain/janggi";
import { PieceIcon, SetupPreview } from "@/features/game/components";
import { useSettings } from "@/features/settings/store";

const Layout = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
  margin: 0 auto;
`;

const SetupList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;

const SetupItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px;
  border: 1px solid var(--border, rgba(128, 128, 128, 0.3));
  border-radius: 8px;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  line-height: 1.65;
  color: var(--text-title);

  ul {
    padding-left: 18px;
    list-style: disc;
  }
  li + li {
    margin-top: 4px;
  }
  strong {
    color: var(--text-strong);
  }
`;

const PieceRow = styled.div`
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 12px;
  align-items: start;
  padding: 12px 0;

  & + & {
    border-top: 1px solid var(--border, rgba(0, 0, 0, 0.08));
  }

  b {
    display: block;
    color: var(--text-strong);
  }
  span {
    font-size: 14px;
    color: var(--text-muted);
  }
`;

const PIECE_GUIDE: { kind: PieceKind; name: string; text: string }[] = [
  {
    kind: "general",
    name: "장 (楚·漢)",
    text: "궁성 안에서만 움직여요. 선을 따라 한 칸씩, 궁성의 대각선도 쓸 수 있어요. 잡히면(외통) 대국이 끝나요.",
  },
  { kind: "guard", name: "사 (士)", text: "장과 똑같이 궁성 안에서만 선을 따라 한 칸씩 움직여요." },
  {
    kind: "chariot",
    name: "차 (車)",
    text: "가로·세로로 막히기 전까지 몇 칸이든 가요. 궁성 안에서는 대각선 선을 따라서도 갈 수 있어요.",
  },
  {
    kind: "cannon",
    name: "포 (包)",
    text: "가로·세로로 기물 하나를 사이에 두고 뛰어넘어요(받침 필요). 포는 포를 넘을 수도, 잡을 수도 없어요.",
  },
  {
    kind: "horse",
    name: "마 (馬)",
    text: "한 칸 직선으로 간 뒤 바깥쪽 대각선으로 한 칸 더 가요. 처음 한 칸 길목에 기물이 있으면 막혀서 못 가요.",
  },
  {
    kind: "elephant",
    name: "상 (象)",
    text: "한 칸 직선으로 간 뒤 대각선으로 두 칸 가요. 가는 길목 두 곳 중 하나라도 기물이 있으면 못 가요.",
  },
  {
    kind: "soldier",
    name: "졸·병 (卒·兵)",
    text: "앞이나 옆으로 한 칸씩 가요(뒤로는 못 가요). 상대 궁성 안에서는 대각선 앞으로도 갈 수 있어요.",
  },
];

/** 도움말 (/help) - 기물 이동과 이 앱의 규칙 */
export function HelpPage() {
  const { pieceStyle } = useSettings();

  return (
    <>
      <PageHeader title="도움말" description="장기 규칙과 기물 이동 방법을 안내해요." />
      <Layout>
        <Card title="기본 규칙">
          <Section>
            <ul>
              <li>
                <strong>초</strong>(파랑)가 먼저 두고 <strong>한</strong>(빨강)이 이어서 한 수씩 번갈아 둬요.
              </li>
              <li>
                상대의 장을 <strong>장군</strong>으로 몰았을 때, 상대가 어떻게 해도 피할 수 없으면(<strong>외통</strong>
                ) 이겨요.
              </li>
              <li>장군을 받으면 반드시 피하거나 막아야 해요(멍군). 화면에서 둘 수 있는 곳만 표시돼요.</li>
              <li>
                <strong>한수쉼</strong>은 수를 두지 않고 차례를 넘기는 거예요.
              </li>
              <li>무르기로 마지막 수를 되돌릴 수 있어요.</li>
            </ul>
          </Section>
        </Card>

        <Card title="기물 이동" description="초와 한의 기물 모양만 다르고 움직임은 같아요" flush>
          <div style={{ padding: "0 22px 8px" }}>
            {PIECE_GUIDE.map(({ kind, name, text }) => (
              <PieceRow key={kind}>
                <PieceIcon piece={{ side: "cho", kind }} pieceStyle={pieceStyle} size={40} />
                <div>
                  <b>{name}</b>
                  <span>{text}</span>
                </div>
              </PieceRow>
            ))}
          </div>
        </Card>

        <Card title="점수와 승부">
          <Section>
            <p>
              기물마다 점수가 있어요:{" "}
              {(["chariot", "cannon", "horse", "elephant", "guard", "soldier"] as PieceKind[])
                .map((k) => `${PIECE_NAMES[k]} ${PIECE_POINTS[k]}점`)
                .join(" · ")}
              (장은 점수에 들어가지 않아요).
            </p>
            <ul>
              <li>
                처음엔 초 72점, 한은 후공 덤 {HAN_KOMI}점을 더해 73.5점으로 시작해요. 기물을 잃으면 그만큼 깎여요.
              </li>
              <li>
                기물을 잡혀 한쪽이 <strong>{LOW_SCORE_LIMIT}점 이하</strong>가 되면, 그 쪽이 한 수 더 두고 점수가 높은 쪽이
                이겨요. 그 수가 상대의 기물을 잡으면 상대도 한 수 더 둔 뒤에 가려요. <strong>{GAME_MOVE_LIMIT}수</strong>에
                이르면 그 자리에서 점수로 가려요.
              </li>
              <li>
                내 점수가 상대보다 낮은 채로 <strong>한수쉼</strong>을 하면 그 자리에서 패배해요.
              </li>
              <li>기권하거나 시간을 다 쓰면 패배해요.</li>
            </ul>
          </Section>
        </Card>

        <Card title="상차림" description="마·상을 놓는 순서를 고를 수 있어요">
          <Section>
            <p>대국을 시작할 때 내 상차림과 상대 상차림을 각각 골라요. 왼쪽부터의 배치 순서예요.</p>
            <SetupList>
              {SETUPS.map((s) => (
                <SetupItem key={s.id}>
                  <SetupPreview setupId={s.id} side="cho" pieceStyle={pieceStyle} />
                  <strong>{s.label}</strong>
                </SetupItem>
              ))}
            </SetupList>
          </Section>
        </Card>

        <Card title="시간 규칙">
          <Section>
            <p>
              한 쪽당 <strong>본시간</strong>이 주어지고, 다 쓰면 <strong>초읽기</strong>가 시작돼요. 초읽기 한 번 안에
              수를 두면 횟수가 줄지 않고, 시간이 넘으면 횟수가 하나씩 줄어요. 횟수를 모두 쓰면 시간패예요.
            </p>
          </Section>
        </Card>
      </Layout>
    </>
  );
}
