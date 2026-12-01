import { useEffect, useRef } from "react";
import styled from "styled-components";
import { PIECE_NAMES, SIDE_LABELS, isPassMove, type MoveRecord, type Point } from "@/domain/janggi";
import type { PieceStyle } from "@/features/settings/store";
import { PieceIcon } from "../Piece";

const List = styled.ol`
  max-height: 460px;
  overflow-y: auto;
  margin: 0 -8px;
`;

const Row = styled.li<{ $last: boolean; $clickable: boolean }>`
  display: grid;
  grid-template-columns: 28px 22px 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  background: ${({ $last }) => ($last ? "var(--accent-soft)" : "transparent")};
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};
`;

const No = styled.span`
  color: var(--text-faint);
  font-variant-numeric: tabular-nums;
`;

const Side = styled.span<{ $side: "cho" | "han" }>`
  font-weight: 700;
  color: ${({ $side }) => `var(--${$side})`};
`;

const Coord = styled.span`
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
`;

const Empty = styled.p`
  padding: 20px 0;
  text-align: center;
  color: var(--text-faint);
`;

/** 초의 시점에서 본 좌표 (줄 1~9, 행 1~10) */
const coord = ({ file, rank }: Point) => `${file + 1},${10 - rank}`;

interface MoveListProps {
  moves: MoveRecord[];
  pieceStyle: PieceStyle;
  /** 강조할 수 (몇 번째 수까지 보고 있는지, 기본은 마지막) - 복기에서 써요 */
  current?: number;
  /** 주면 수를 눌러 그 수까지로 이동해요 (step = 그 수의 번호) */
  onSelect?: (step: number) => void;
}

/** 수순 목록 */
export function MoveList({ moves, pieceStyle, current = moves.length, onSelect }: MoveListProps) {
  const currentRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "nearest" });
  }, [current, moves.length]);

  if (moves.length === 0) return <Empty>아직 둔 수가 없어요</Empty>;

  return (
    <List>
      {moves.map((move, i) => (
        <Row
          key={i}
          $last={i === current - 1}
          $clickable={!!onSelect}
          ref={i === current - 1 ? currentRef : undefined}
          onClick={onSelect ? () => onSelect(i + 1) : undefined}
        >
          <No>{i + 1}</No>
          <PieceIcon piece={move.piece} pieceStyle={pieceStyle} size={22} />
          {isPassMove(move) ? (
            <>
              <span>
                <Side $side={move.piece.side}>{SIDE_LABELS[move.piece.side]}</Side> 한수쉼
              </span>
              <Coord>쉼</Coord>
            </>
          ) : (
            <>
              <span>
                <Side $side={move.piece.side}>{SIDE_LABELS[move.piece.side]}</Side> {PIECE_NAMES[move.piece.kind]}
                {move.captured && ` × ${PIECE_NAMES[move.captured.kind]}`}
              </span>
              <Coord>
                {coord(move.from)} → {coord(move.to)}
              </Coord>
            </>
          )}
        </Row>
      ))}
    </List>
  );
}
