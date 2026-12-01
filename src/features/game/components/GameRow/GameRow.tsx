import { Popconfirm } from "antd";
import { ChevronRight, Trash2 } from "lucide-react";
import styled from "styled-components";
import { LEVEL_LABELS, SIDE_LABELS, getHumanSide, getOutcome, type Game, type Outcome } from "@/domain/janggi";
import { ellipsis } from "@/styles";
import { formatRelative } from "@/utils";

const OUTCOME_LABEL: Record<Outcome, string> = { win: "승", lose: "패" };
const OUTCOME_COLOR: Record<Outcome, string> = {
  win: "var(--success)",
  lose: "var(--danger)",
};

const Root = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 22px;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover {
    background: var(--bg-card-hover);
  }
`;

const Badge = styled.span<{ $color: string }>`
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  font-weight: 800;
  color: #fff;
  background: ${({ $color }) => $color};
  clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
`;

const Text = styled.div`
  flex: 1;
  min-width: 0;

  strong {
    display: block;
    color: var(--text-strong);
    ${ellipsis}
  }
  span {
    font-size: 13px;
    color: var(--text-muted);
  }
`;

const DeleteButton = styled.button`
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  color: var(--text-faint);

  &:hover {
    color: var(--danger);
    background: var(--bg-subtle);
  }
`;

interface GameRowProps {
  game: Game;
  onClick: () => void;
  /** 주면 삭제 버튼이 보여요 */
  onDelete?: () => void;
}

/** 대국 한 줄 요약 (최근 기록 · 기록 목록) */
export function GameRow({ game, onClick, onDelete }: GameRowProps) {
  const outcome = getOutcome(game);
  const side = getHumanSide(game);

  return (
    <Root onClick={onClick}>
      <Badge $color={outcome ? OUTCOME_COLOR[outcome] : "var(--primary)"}>
        {outcome ? OUTCOME_LABEL[outcome] : "…"}
      </Badge>
      <Text>
        <strong>
          {LEVEL_LABELS[game.level]} · 내 진영 {SIDE_LABELS[side]}
        </strong>
        <span>
          {game.moves.length}수 · {formatRelative(game.updatedAt)}
        </span>
      </Text>
      {onDelete && (
        <Popconfirm
          title="이 대국을 삭제할까요?"
          okText="삭제"
          cancelText="취소"
          okButtonProps={{ danger: true }}
          onConfirm={onDelete}
        >
          <DeleteButton type="button" aria-label="대국 삭제" onClick={(e) => e.stopPropagation()}>
            <Trash2 size={16} />
          </DeleteButton>
        </Popconfirm>
      )}
      <ChevronRight size={18} color="var(--text-faint)" />
    </Root>
  );
}
