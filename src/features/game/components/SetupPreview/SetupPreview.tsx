import { SETUPS, type SetupId, type Side } from "@/domain/janggi";
import type { PieceStyle } from "@/features/settings/store";
import { PieceShape } from "../Piece";

const CELL = 64;

interface SetupPreviewProps {
  setupId: SetupId;
  side: Side;
  pieceStyle: PieceStyle;
}

/** 상차림 미리보기 그림 - 마와 상이 놓이는 순서만 보여줘요 (자기 기준 왼쪽부터 1·2·6·7번 줄) */
export function SetupPreview({ setupId, side, pieceStyle }: SetupPreviewProps) {
  const setup = SETUPS.find((s) => s.id === setupId) ?? SETUPS[0];

  return (
    <svg
      viewBox={`0 0 ${CELL * setup.pattern.length} ${CELL}`}
      width="100%"
      style={{ maxWidth: 280 }}
      role="img"
      aria-label={`${setup.label} 상차림`}
    >
      {setup.pattern.map((kind, i) => (
        <g key={i} transform={`translate(${CELL * i + CELL / 2} ${CELL / 2})`}>
          <PieceShape piece={{ side, kind }} pieceStyle={pieceStyle} />
        </g>
      ))}
    </svg>
  );
}
