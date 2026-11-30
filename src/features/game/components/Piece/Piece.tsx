import { PIECE_GLYPHS, type Piece, type PieceKind } from "@/domain/janggi";
import type { PieceStyle } from "@/features/settings/store";

/** 기물 크기 (장 > 차·포 > 마·상 > 사·졸) - 중심 기준 반지름 */
const PIECE_RADIUS: Record<PieceKind, number> = {
  general: 27,
  chariot: 24,
  cannon: 24,
  horse: 22,
  elephant: 22,
  guard: 19,
  soldier: 17,
};

const SIDE_COLOR = { cho: "#1d5fc0", han: "#c8382d" } as const;

/** 정팔각형 꼭짓점 */
const octagon = (r: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const angle = (Math.PI / 4) * i + Math.PI / 8;
    return `${(Math.cos(angle) * r).toFixed(2)},${(Math.sin(angle) * r).toFixed(2)}`;
  }).join(" ");

const FONT =
  '"Pretendard Variable", "Pretendard", "Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", "PingFang TC", sans-serif';

interface PieceShapeProps {
  piece: Piece;
  pieceStyle: PieceStyle;
}

/** 원점(0,0) 중심으로 그리는 기물 (SVG 안에서 사용) */
export function PieceShape({ piece, pieceStyle }: PieceShapeProps) {
  const r = PIECE_RADIUS[piece.kind];
  const color = SIDE_COLOR[piece.side];
  const glyph = PIECE_GLYPHS[pieceStyle][piece.side][piece.kind];

  return (
    <g>
      <polygon points={octagon(r)} fill="rgba(0,0,0,0.18)" transform="translate(1.5 2.5)" />
      <polygon points={octagon(r)} fill="#f8ecce" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      <polygon
        points={octagon(r - 4)}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={0.55}
        strokeLinejoin="round"
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        y={1}
        fontSize={pieceStyle === "hanja" ? r * 1.15 : r * 1.0}
        fontWeight={800}
        fill={color}
        fontFamily={FONT}
      >
        {glyph}
      </text>
    </g>
  );
}

interface PieceIconProps extends PieceShapeProps {
  size?: number;
}

/** 목록 · 잡은 기물 표시용 작은 기물 아이콘 */
export function PieceIcon({ piece, pieceStyle, size = 22 }: PieceIconProps) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" aria-hidden="true">
      <PieceShape piece={piece} pieceStyle={pieceStyle} />
    </svg>
  );
}
