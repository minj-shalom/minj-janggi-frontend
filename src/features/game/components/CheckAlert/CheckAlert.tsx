import { ShieldAlert, Swords } from "lucide-react";
import styled, { keyframes } from "styled-components";
import type { Side } from "@/domain/janggi";

const pop = keyframes`
  0% { opacity: 0; transform: scale(0.55); }
  14% { opacity: 1; transform: scale(1.08); }
  24% { transform: scale(1); }
  72% { opacity: 1; }
  100% { opacity: 0; transform: scale(1.04); }
`;

/** 장군이 생긴 순간 보드 가운데에 잠깐 크게 떴다가 사라지는 표시 */
const Flash = styled.div<{ $mine: boolean }>`
  position: absolute;
  inset: 0;
  z-index: 3;
  display: grid;
  place-items: center;
  pointer-events: none;

  > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 14px 34px 12px;
    border-radius: 18px;
    color: #fff;
    background: ${({ $mine }) => ($mine ? "rgba(200, 56, 45, 0.94)" : "rgba(58, 42, 28, 0.94)")};
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
    animation: ${pop} 1.9s ease-out forwards;
  }
  strong {
    font-size: 40px;
    font-weight: 900;
    line-height: 1.1;
    letter-spacing: -0.03em;
  }
  span {
    font-size: 14px;
    font-weight: 600;
    opacity: 0.92;
  }
`;

interface CheckProps {
  /** 장군을 당한 진영 (장군이 아니면 null) */
  checkedSide: Side | null;
  mySide: Side;
}

/** 장군(내가 부른 것 · 상대가 부른 것)을 알리는 큰 표시. 수가 바뀔 때마다 key 로 다시 재생해요 */
export function CheckFlash({ checkedSide, mySide }: CheckProps) {
  if (!checkedSide) return null;
  const mine = checkedSide === mySide;
  return (
    <Flash $mine={mine} role="status">
      <div>
        <strong>장군!</strong>
        <span>{mine ? "장을 지키는 수(멍군)를 두세요" : "내가 장군을 불렀어요"}</span>
      </div>
    </Flash>
  );
}

const Notice = styled.div<{ $mine: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  font-size: 14px;
  line-height: 1.5;
  color: ${({ $mine }) => ($mine ? "var(--danger)" : "var(--accent-strong)")};
  background: ${({ $mine }) => ($mine ? "var(--han-soft)" : "var(--accent-soft)")};
  box-shadow: inset 0 0 0 1.5px ${({ $mine }) => ($mine ? "var(--danger)" : "var(--accent)")};

  svg {
    flex: none;
    margin-top: 2px;
  }
  b {
    font-weight: 800;
  }
`;

/** 장군인 동안 계속 남아 있는 안내 (무엇을 해야 하는지) */
export function CheckNotice({ checkedSide, mySide }: CheckProps) {
  if (!checkedSide) return null;
  const mine = checkedSide === mySide;
  return (
    <Notice $mine={mine} role="alert">
      {mine ? <ShieldAlert size={18} /> : <Swords size={18} />}
      {mine ? (
        <span>
          <b>장군이에요!</b> 장을 지키는 수(멍군)만 둘 수 있어요. 초록 점선 기물만 움직일 수 있고, 한수쉼은 할 수
          없어요.
        </span>
      ) : (
        <span>
          <b>장군!</b> 상대는 멍군인 수만 둘 수 있어요.
        </span>
      )}
    </Notice>
  );
}
