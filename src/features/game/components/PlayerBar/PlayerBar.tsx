import { Bot, Loader, User } from "lucide-react";
import styled, { css } from "styled-components";
import {
  LEVEL_LABELS,
  LOW_SCORE_LIMIT,
  SIDE_LABELS,
  formatScore,
  type Game,
  type Piece,
  type PlayerInfo,
} from "@/domain/janggi";
import type { PieceStyle } from "@/features/settings/store";
import { cardSurface, ellipsis } from "@/styles";
import { formatClock } from "@/utils";
import { PieceIcon } from "../Piece";

const Root = styled.div<{ $active: boolean }>`
  ${cardSurface}
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  transition: box-shadow 0.15s ease;

  ${({ $active }) =>
    $active &&
    css`
      box-shadow: inset 0 0 0 2px var(--accent);
      background: var(--accent-soft);
    `}
`;

const Avatar = styled.div<{ $side: "cho" | "han" }>`
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  font-size: 16px;
  font-weight: 800;
  color: ${({ $side }) => `var(--${$side})`};
  background: ${({ $side }) => `var(--${$side}-soft)`};
`;

const Info = styled.div`
  flex: 1;
  min-width: 0;
`;

const Name = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  color: var(--text-strong);

  span {
    ${ellipsis}
  }
  svg {
    flex: none;
    color: var(--text-faint);
  }
`;

/** 내 점수 · 상대 점수 (앞서면 초록, 10점에 가까워지면 빨강) */
const Points = styled.div<{ $tone: "lead" | "behind" | "danger" }>`
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  min-width: 52px;
  line-height: 1.15;
  color: ${({ $tone }) =>
    $tone === "danger" ? "var(--danger)" : $tone === "lead" ? "var(--success)" : "var(--text-mid)"};

  strong {
    font-size: 19px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
  span {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--text-muted);
  }
`;

const Thinking = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-strong);

  svg {
    color: var(--accent-strong);
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const Captured = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1px;
  min-height: 22px;
  margin-top: 2px;
`;

const Clock = styled.div<{ $active: boolean; $tone: "normal" | "byoyomi" | "danger" }>`
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 84px;
  padding: 5px 10px 6px;
  border-radius: var(--radius-md);
  background: var(--bg-subtle);
  color: ${({ $active, $tone }) =>
    !$active
      ? "var(--text-faint)"
      : $tone === "danger"
        ? "var(--danger)"
        : $tone === "byoyomi"
          ? "var(--warning)"
          : "var(--text-strong)"};
`;

const Time = styled.div`
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
`;

/** 남은 초읽기 횟수 (채워진 점이 남은 횟수, 횟수가 많으면 숫자) */
const Periods = styled.div`
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  font-weight: 600;
  color: var(--text-muted);
`;

/** 점으로 보여줄 수 있는 최대 초읽기 횟수 - 이보다 많으면 시계 칸이 넓어져서 숫자로 보여줘요 */
const MAX_PERIOD_DOTS = 5;

const Dot = styled.span<{ $on: boolean }>`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ $on }) => ($on ? "var(--accent)" : "transparent")};
  box-shadow: inset 0 0 0 1.5px ${({ $on }) => ($on ? "var(--accent)" : "var(--border-strong)")};
`;

interface PlayerBarProps {
  game: Game;
  player: PlayerInfo;
  captured: Piece[];
  pieceStyle: PieceStyle;
  /** 이 대국자의 점수 (한은 덤 1.5 포함) */
  score: number;
  /** 상대 점수 (앞서는지 비교용) */
  opponentScore: number;
  /** 엔진이 수를 계산하는 중 */
  thinking?: boolean;
}

/** 대국자 정보 (이름 · 진영 · 잡은 기물 · 시계) */
export function PlayerBar({ game, player, captured, pieceStyle, score, opponentScore, thinking }: PlayerBarProps) {
  const active = game.status === "playing" && game.turn === player.side;
  const clock = game.clocks[player.side];
  const inByoyomi = clock.mainMs === 0;
  const tone = inByoyomi ? (clock.periodMs <= 10_000 ? "danger" : "byoyomi") : "normal";
  const isEngine = player.type === "engine";
  const scoreTone = score <= LOW_SCORE_LIMIT + 5 ? "danger" : score > opponentScore ? "lead" : "behind";

  return (
    <Root $active={active}>
      <Avatar $side={player.side}>{SIDE_LABELS[player.side]}</Avatar>
      <Info>
        <Name>
          {isEngine ? <Bot size={15} /> : <User size={15} />}
          <span>{isEngine ? `${player.name} · ${LEVEL_LABELS[game.level]}` : player.name}</span>
          {thinking && (
            <Thinking>
              <Loader size={12} />
              생각 중
            </Thinking>
          )}
        </Name>
        <Captured>
          {captured.map((piece, i) => (
            <PieceIcon key={i} piece={piece} pieceStyle={pieceStyle} size={20} />
          ))}
        </Captured>
      </Info>
      <Points $tone={scoreTone} aria-label={`${SIDE_LABELS[player.side]} 점수 ${formatScore(score)}점`}>
        <strong>{formatScore(score)}</strong>
        <span>점</span>
      </Points>
      <Clock $active={active} $tone={tone}>
        <Time>{formatClock(inByoyomi ? clock.periodMs : clock.mainMs)}</Time>
        <Periods aria-label={`초읽기 ${clock.periodsLeft}회 남음`}>
          초읽기
          {game.timeControl.byoyomiPeriods > MAX_PERIOD_DOTS ? (
            <span>{clock.periodsLeft}회</span>
          ) : (
            Array.from({ length: game.timeControl.byoyomiPeriods }, (_, n) => (
              <Dot key={n} $on={n < clock.periodsLeft} />
            ))
          )}
        </Periods>
      </Clock>
    </Root>
  );
}
