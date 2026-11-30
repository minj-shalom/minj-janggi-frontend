import { Button, Modal } from "antd";
import { Flag, Handshake, Trophy } from "lucide-react";
import styled from "styled-components";
import { getOutcome, type Game, type Outcome } from "@/domain/janggi";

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
  background: ${({ $outcome }) =>
    $outcome === "win" ? "var(--success)" : $outcome === "lose" ? "var(--danger)" : "var(--text-faint)"};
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

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  margin-top: 20px;
`;

const TITLES: Record<Outcome, string> = { win: "승리했어요!", lose: "패배했어요", draw: "무승부예요" };

function describeReason(game: Game, outcome: Outcome): string {
  const reason = game.result?.reason;
  const win = outcome === "win";
  switch (reason) {
    case "checkmate":
      return win ? "상대의 궁을 잡았어요" : "내 궁이 잡혔어요";
    case "resign":
      return win ? "상대가 기권했어요" : "기권했어요";
    case "timeout":
      return win ? "상대의 시간이 다 됐어요" : "시간이 다 됐어요";
    default:
      return "서로 승부를 가리지 못했어요";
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
  const Icon = outcome === "win" ? Trophy : outcome === "lose" ? Flag : Handshake;

  return (
    <Modal open={open} onCancel={onClose} footer={null} centered width={360} title={null}>
      <Body>
        <IconBox $outcome={outcome}>
          <Icon size={30} />
        </IconBox>
        <Title>{TITLES[outcome]}</Title>
        <Reason>{describeReason(game, outcome)}</Reason>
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
