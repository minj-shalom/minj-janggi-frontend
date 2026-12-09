import { Button, Modal } from "antd";
import { Flag, Trophy } from "lucide-react";
import styled from "styled-components";
import {
  SIDE_LABELS,
  formatScore,
  getHumanSide,
  getOutcome,
  getScoreEndDetail,
  getScores,
  opponentOf,
  type Game,
  type Outcome,
} from "@/domain/janggi";

const Body = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 0 4px;
  text-align: center;
`;

const IconBox = styled.div<{ $outcome: Outcome }>`
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin-bottom: 8px;
  color: #fff;
  clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
  background: ${({ $outcome }) => ($outcome === "win" ? "var(--success)" : "var(--danger)")};
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-strong);
`;

const Reason = styled.p`
  color: var(--text-muted);
`;

/** 최종 점수 (내 점수 : 상대 점수) */
const Scoreboard = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  width: 100%;
  margin-top: 10px;
  padding: 12px 8px;
  border-radius: var(--radius-md);
  background: var(--bg-subtle);

  div {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 88px;
    line-height: 1.2;
  }
  span {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
  }
  strong {
    font-size: 22px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    color: var(--text-strong);
  }
  em {
    font-style: normal;
    font-weight: 700;
    color: var(--text-faint);
  }
  .win strong {
    color: var(--success);
  }
`;

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  margin-top: 20px;
`;

const TITLES: Record<Outcome, string> = { win: "승리했어요!", lose: "패배했어요" };

function describeReason(game: Game, outcome: Outcome): string {
  const win = outcome === "win";
  switch (game.result?.reason) {
    case "checkmate":
      return win ? "상대의 장을 외통으로 잡았어요" : "내 장이 외통으로 잡혔어요";
    case "resign":
      return win ? "상대가 기권했어요" : "기권했어요";
    case "timeout":
      return win ? "상대의 시간이 다 됐어요" : "시간이 다 됐어요";
    case "pass":
      return win ? "상대가 점수가 뒤진 채 한수쉼을 했어요" : "점수가 뒤진 채 한수쉼을 해서 패배했어요";
    case "score": {
      const detail = getScoreEndDetail(game);
      const cause = detail === "low_score" ? "한 쪽 점수가 10점 이하가 된 뒤 한 수씩 더 두고" : "200수에 도달해";
      return `${cause} 점수로 승부를 가렸어요`;
    }
    default:
      return "";
  }
}

interface ResultModalProps {
  game: Game;
  open: boolean;
  onClose: () => void;
  onReplay: () => void;
  onRematch: () => void;
  onHome: () => void;
}

/** 대국 결과 (승패 · 사유 · 복기하기 · 다시 두기 · 홈으로) */
export function ResultModal({ game, open, onClose, onReplay, onRematch, onHome }: ResultModalProps) {
  const outcome = getOutcome(game);
  if (!outcome) return null;
  const Icon = outcome === "win" ? Trophy : Flag;
  const scores = getScores(game.board);
  const me = getHumanSide(game);
  const opponent = opponentOf(me);

  return (
    <Modal open={open} onCancel={onClose} footer={null} centered width={360} title={null}>
      <Body>
        <IconBox $outcome={outcome}>
          <Icon size={30} />
        </IconBox>
        <Title>{TITLES[outcome]}</Title>
        <Reason>{describeReason(game, outcome)}</Reason>
        <Scoreboard>
          <div className={scores[me] > scores[opponent] ? "win" : undefined}>
            <span>내 점수 ({SIDE_LABELS[me]})</span>
            <strong>{formatScore(scores[me])}점</strong>
          </div>
          <em>:</em>
          <div className={scores[opponent] > scores[me] ? "win" : undefined}>
            <span>상대 점수 ({SIDE_LABELS[opponent]})</span>
            <strong>{formatScore(scores[opponent])}점</strong>
          </div>
        </Scoreboard>
        <Actions>
          <Button type="primary" size="large" block onClick={onReplay}>
            복기하기
          </Button>
          <Button size="large" block onClick={onRematch}>
            다시 두기
          </Button>
          <Button size="large" block onClick={onHome}>
            홈으로
          </Button>
        </Actions>
      </Body>
    </Modal>
  );
}
