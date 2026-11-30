import styled, { css } from "styled-components";
import type { ReactNode } from "react";
import { cardSurface, mediaDown } from "@/styles";

const Root = styled.section<{ $hoverable?: boolean }>`
  ${cardSurface}
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  transition: background 0.15s ease;

  ${({ $hoverable }) =>
    $hoverable &&
    css`
      cursor: pointer;
      &:hover {
        background: var(--bg-card-hover);
      }
    `}
`;

const Head = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 22px 22px 8px;

  ${mediaDown.md} {
    padding: 18px 18px 6px;
  }
`;

const Title = styled.h3`
  font-size: 16px;
  font-weight: 800;
  line-height: 1.4;
  letter-spacing: -0.02em;
  color: var(--text-strong);
`;

const Desc = styled.p`
  margin-top: 2px;
  font-size: 13.5px;
  color: var(--text-muted);
`;

const Body = styled.div<{ $flush?: boolean; $hasHead: boolean }>`
  flex: 1;
  min-width: 0;
  padding: ${({ $flush, $hasHead }) => ($flush ? "0" : $hasHead ? "10px 22px 22px" : "22px")};

  ${mediaDown.md} {
    padding: ${({ $flush, $hasHead }) => ($flush ? "0" : $hasHead ? "8px 18px 18px" : "18px")};
  }
`;

interface CardProps {
  title?: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
  /** 본문 패딩 제거 (리스트용) */
  flush?: boolean;
  hoverable?: boolean;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}

/** 기본 카드 */
export function Card({ title, description, extra, flush, hoverable, onClick, className, children }: CardProps) {
  const hasHead = !!(title || extra);
  return (
    <Root $hoverable={hoverable} className={className} onClick={onClick}>
      {hasHead && (
        <Head>
          <div>
            {title && <Title>{title}</Title>}
            {description && <Desc>{description}</Desc>}
          </div>
          {extra}
        </Head>
      )}
      <Body $flush={flush} $hasHead={hasHead}>
        {children}
      </Body>
    </Root>
  );
}
