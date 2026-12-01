import type { Level, PieceKind, SetupId, Side, TimeControl } from "./types";

export const BOARD_FILES = 9;
export const BOARD_RANKS = 10;

/** 선공은 초 */
export const FIRST_SIDE: Side = "cho";

export const opponentOf = (side: Side): Side => (side === "cho" ? "han" : "cho");

export const SIDE_LABELS: Record<Side, string> = { cho: "초", han: "한" };

export const LEVELS: { id: Level; label: string; description: string }[] = [
  { id: "beginner", label: "입문", description: "이제 막 장기를 배우는 분" },
  { id: "novice", label: "초급", description: "기본 규칙을 아는 분" },
  { id: "intermediate", label: "중급", description: "수읽기를 즐기는 분" },
  { id: "advanced", label: "상급", description: "도전적인 대국을 원하는 분" },
  { id: "master", label: "최상", description: "상급도 쉬운 분" },
];

export const LEVEL_LABELS: Record<Level, string> = {
  beginner: "입문",
  novice: "초급",
  intermediate: "중급",
  advanced: "상급",
  master: "최상",
};

/** 상차림 4종 (화면에 2열로 보이는 순서) - pattern 은 자기 기준 왼쪽부터 1·2·6·7번 줄에 놓이는 기물 */
export const SETUPS: { id: SetupId; label: string; pattern: readonly [PieceKind, PieceKind, PieceKind, PieceKind] }[] =
  [
    { id: "MSMS", label: "마상마상", pattern: ["horse", "elephant", "horse", "elephant"] },
    { id: "SMSM", label: "상마상마", pattern: ["elephant", "horse", "elephant", "horse"] },
    { id: "MSSM", label: "마상상마", pattern: ["horse", "elephant", "elephant", "horse"] },
    { id: "SMMS", label: "상마마상", pattern: ["elephant", "horse", "horse", "elephant"] },
  ];

export const SETUP_LABELS: Record<SetupId, string> = {
  MSSM: "마상상마",
  MSMS: "마상마상",
  SMMS: "상마마상",
  SMSM: "상마상마",
};

/** 기본 시간 규칙 - 본시간 5분을 다 쓰면 30초 초읽기 3회 */
export const DEFAULT_TIME_CONTROL: TimeControl = { mainSeconds: 5 * 60, byoyomiSeconds: 30, byoyomiPeriods: 3 };

/** 새 대국에서 고를 수 있는 시간 값 (서버 허용 범위: 본시간 2시간 · 초읽기 10분 · 20회 이하) */
export const TIME_CONTROL_CHOICES: Record<keyof TimeControl, readonly number[]> = {
  mainSeconds: [5, 10, 15, 20, 30, 60].map((minutes) => minutes * 60),
  byoyomiSeconds: [10, 20, 30, 40, 50, 60],
  byoyomiPeriods: [1, 2, 3, 5, 7, 10],
};

export const PIECE_NAMES: Record<PieceKind, string> = {
  general: "장",
  chariot: "차",
  cannon: "포",
  horse: "마",
  elephant: "상",
  guard: "사",
  soldier: "졸/병",
};

/** 기물 표기 (한자 / 한글) */
export const PIECE_GLYPHS: Record<"hanja" | "hangul", Record<Side, Record<PieceKind, string>>> = {
  hanja: {
    cho: { general: "楚", chariot: "車", cannon: "包", horse: "馬", elephant: "象", guard: "士", soldier: "卒" },
    han: { general: "漢", chariot: "車", cannon: "包", horse: "馬", elephant: "象", guard: "士", soldier: "兵" },
  },
  hangul: {
    cho: { general: "초", chariot: "차", cannon: "포", horse: "마", elephant: "상", guard: "사", soldier: "졸" },
    han: { general: "한", chariot: "차", cannon: "포", horse: "마", elephant: "상", guard: "사", soldier: "병" },
  },
};

/** 기물별 점수 (초 · 한 같음). 장은 점수에 들어가지 않아요 */
export const PIECE_POINTS: Record<PieceKind, number> = {
  general: 0,
  guard: 3,
  elephant: 3,
  horse: 5,
  cannon: 7,
  chariot: 13,
  soldier: 2,
};

/** 한이 후공이라 처음부터 더 갖고 시작하는 점수 */
export const HAN_KOMI = 1.5;
/** 한 대국에서 둘 수 있는 최대 수(한수쉼 포함). 도달하면 점수로 승부해요 */
export const GAME_MOVE_LIMIT = 200;
/** 어느 한 쪽이 이 점수 이하가 되면 그 자리에서 끝내고 점수로 승부해요 */
export const LOW_SCORE_LIMIT = 10;
