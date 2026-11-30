import { memo } from "react";
import styled, { keyframes } from "styled-components";
import { BOARD_FILES, BOARD_RANKS, type Board as BoardData, type Move, type Point, type Side } from "@/domain/janggi";
import type { BoardTheme, PieceStyle } from "@/features/settings/store";
import { PieceShape } from "../Piece";

/** 교차점 사이 간격과 바깥 여백 (SVG 좌표 단위) */
const CELL = 60;
const PAD = 36;
const WIDTH = (BOARD_FILES - 1) * CELL + PAD * 2;
const HEIGHT = (BOARD_RANKS - 1) * CELL + PAD * 2;

/** 궁성 대각선 (file, rank) 양 끝점 */
const PALACE_DIAGONALS: [Point, Point][] = [
  [
    { file: 3, rank: 0 },
    { file: 5, rank: 2 },
  ],
  [
    { file: 5, rank: 0 },
    { file: 3, rank: 2 },
  ],
  [
    { file: 3, rank: 7 },
    { file: 5, rank: 9 },
  ],
  [
    { file: 5, rank: 7 },
    { file: 3, rank: 9 },
  ],
];

const THEMES: Record<BoardTheme, { bg: string; line: string; river: string }> = {
  wood: { bg: "#e6c07f", line: "#5a3b19", river: "rgba(60, 110, 150, 0.16)" },
  paper: { bg: "#f6f0e2", line: "#3a342b", river: "rgba(60, 110, 150, 0.13)" },
};

/** 나무 테두리 (장기판 틀) */
const Frame = styled.div`
  padding: clamp(5px, 1.8%, 10px);
  border-radius: 12px;
  background: linear-gradient(145deg, #8f5f2e, #5c3a18);
  box-shadow:
    0 8px 22px rgba(58, 36, 16, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
`;

const Svg = styled.svg`
  display: block;
  width: 100%;
  height: auto;
  border-radius: 5px;
  user-select: none;
  touch-action: manipulation;
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.55; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.12); }
`;

/** 장군을 당한 장 뒤에서 붉게 깜빡이는 표시 */
const CheckHalo = styled.circle`
  transform-box: fill-box;
  transform-origin: center;
  animation: ${pulse} 1.1s ease-in-out infinite;
`;

const HitArea = styled.circle`
  fill: transparent;
  cursor: pointer;
`;

export interface BoardProps {
  board: BoardData;
  /** 화면 아래쪽에 놓일 진영 (한이면 180° 돌려서 보여줘요) */
  orientation: Side;
  selected: Point | null;
  /** 이동 가능 위치 */
  targets: Point[];
  lastMove: Move | null;
  pieceStyle: PieceStyle;
  boardTheme: BoardTheme;
  showHints: boolean;
  /** false 면 칸을 눌러도 반응하지 않아요 (복기 · 종료 후) */
  interactive: boolean;
  /** 장군을 당한 장의 칸 (붉게 표시) */
  checkAt?: Point | null;
  /** 장군일 때 장을 지키는(멍군) 수를 둘 수 있는 기물의 칸 (초록 테두리로 표시) */
  movable?: Point[];
  onPointClick?: (point: Point) => void;
}

/** 장기판 (9열 x 10행 교차점, 궁성 대각선, 강) */
export const Board = memo(function Board({
  board,
  orientation,
  selected,
  targets,
  lastMove,
  pieceStyle,
  boardTheme,
  showHints,
  interactive,
  checkAt,
  movable,
  onPointClick,
}: BoardProps) {
  const palette = THEMES[boardTheme];
  const flip = orientation === "han";
  const x = (file: number) => PAD + (flip ? BOARD_FILES - 1 - file : file) * CELL;
  const y = (rank: number) => PAD + (flip ? BOARD_RANKS - 1 - rank : rank) * CELL;

  const files = Array.from({ length: BOARD_FILES }, (_, i) => i);
  const ranks = Array.from({ length: BOARD_RANKS }, (_, i) => i);
  const riverTop = Math.min(y(4), y(5));

  return (
    <Frame>
      <Svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="장기판">
        <rect width={WIDTH} height={HEIGHT} fill={palette.bg} />

        {/* 강 */}
        <rect x={PAD} y={riverTop} width={(BOARD_FILES - 1) * CELL} height={CELL} fill={palette.river} />
        <text
          x={WIDTH / 2}
          y={riverTop + CELL / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={22}
          fontWeight={700}
          letterSpacing={28}
          fill={palette.line}
          opacity={0.28}
          style={{ pointerEvents: "none" }}
        >
          강
        </text>

        {/* 격자 */}
        <g stroke={palette.line} strokeWidth={1.4} strokeLinecap="round">
          {ranks.map((rank) => (
            <line key={`h${rank}`} x1={x(0)} y1={y(rank)} x2={x(8)} y2={y(rank)} />
          ))}
          {files.map((file) => (
            <line key={`v${file}`} x1={x(file)} y1={y(0)} x2={x(file)} y2={y(9)} />
          ))}
          {PALACE_DIAGONALS.map(([a, b], i) => (
            <line key={`d${i}`} x1={x(a.file)} y1={y(a.rank)} x2={x(b.file)} y2={y(b.rank)} />
          ))}
        </g>
        <rect
          x={Math.min(x(0), x(8))}
          y={PAD}
          width={(BOARD_FILES - 1) * CELL}
          height={(BOARD_RANKS - 1) * CELL}
          fill="none"
          stroke={palette.line}
          strokeWidth={3}
        />

        {/* 마지막 수 */}
        {lastMove && (
          <g style={{ pointerEvents: "none" }}>
            <circle cx={x(lastMove.from.file)} cy={y(lastMove.from.rank)} r={9} fill="rgba(185, 138, 62, 0.7)" />
            <rect
              x={x(lastMove.to.file) - CELL / 2 + 4}
              y={y(lastMove.to.rank) - CELL / 2 + 4}
              width={CELL - 8}
              height={CELL - 8}
              rx={10}
              fill="rgba(185, 138, 62, 0.28)"
              stroke="#b98a3e"
              strokeWidth={2.5}
            />
          </g>
        )}

        {/* 장군을 당한 장 (기물 뒤에서 붉게 깜빡임) */}
        {checkAt && (
          <g style={{ pointerEvents: "none" }}>
            <CheckHalo cx={x(checkAt.file)} cy={y(checkAt.rank)} r={38} fill="rgba(200, 56, 45, 0.35)" />
            <circle cx={x(checkAt.file)} cy={y(checkAt.rank)} r={34} fill="none" stroke="#c8382d" strokeWidth={4} />
          </g>
        )}

        {/* 기물 */}
        <g style={{ pointerEvents: "none" }}>
          {board.map((row, rank) =>
            row.map((piece, file) =>
              piece ? (
                <g key={`${file}-${rank}`} transform={`translate(${x(file)} ${y(rank)})`}>
                  <PieceShape piece={piece} pieceStyle={pieceStyle} />
                </g>
              ) : null,
            ),
          )}
        </g>

        {/* 장군일 때 멍군을 둘 수 있는 기물 */}
        {movable && movable.length > 0 && (
          <g style={{ pointerEvents: "none" }}>
            {movable.map((p) => (
              <circle
                key={`m${p.file}-${p.rank}`}
                cx={x(p.file)}
                cy={y(p.rank)}
                r={32}
                fill="none"
                stroke="#2f8a57"
                strokeWidth={3.5}
                strokeDasharray="7 5"
              />
            ))}
          </g>
        )}

        {/* 선택 · 이동 가능 위치 */}
        <g style={{ pointerEvents: "none" }}>
          {selected && (
            <circle cx={x(selected.file)} cy={y(selected.rank)} r={31} fill="none" stroke="#b98a3e" strokeWidth={4.5} />
          )}
          {showHints &&
            targets.map((t) =>
              board[t.rank][t.file] ? (
                <circle
                  key={`t${t.file}-${t.rank}`}
                  cx={x(t.file)}
                  cy={y(t.rank)}
                  r={30}
                  fill="rgba(200, 56, 45, 0.14)"
                  stroke="#c8382d"
                  strokeWidth={3.5}
                />
              ) : (
                <circle
                  key={`t${t.file}-${t.rank}`}
                  cx={x(t.file)}
                  cy={y(t.rank)}
                  r={9}
                  fill="rgba(58, 42, 28, 0.62)"
                />
              ),
            )}
        </g>

        {/* 터치 영역 */}
        {interactive &&
          ranks.map((rank) =>
            files.map((file) => (
              <HitArea
                key={`hit${file}-${rank}`}
                cx={x(file)}
                cy={y(rank)}
                r={CELL / 2}
                onClick={() => onPointClick?.({ file, rank })}
              />
            )),
          )}
      </Svg>
    </Frame>
  );
});
