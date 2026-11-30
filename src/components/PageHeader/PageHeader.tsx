import styled from "styled-components";
import type { ReactNode } from "react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { mediaDown } from "@/styles";

const Root = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;

  ${mediaDown.md} {
    flex-direction: column;
    align-items: stretch;
    margin-bottom: 18px;
  }
`;

const Title = styled.h1`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 28px;
  font-weight: 800;

  &::before {
    content: "";
    flex: none;
    width: 6px;
    height: 0.9em;
    border-radius: 2px;
    background: var(--accent);
  }
  line-height: 1.3;
  letter-spacing: -0.03em;
  color: var(--text-strong);

  ${mediaDown.md} {
    font-size: 24px;
  }
`;

const Desc = styled.p`
  margin-top: 6px;
  font-size: 15px;
  color: var(--text-muted);
`;

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  /** 브라우저 탭 제목 (title 과 다를 때) */
  documentTitle?: string;
  actions?: ReactNode;
}

/** 페이지 상단 제목 영역 (탭 제목도 함께 설정) */
export function PageHeader({ title, description, documentTitle, actions }: PageHeaderProps) {
  useDocumentTitle(documentTitle ?? title);
  return (
    <Root>
      <div>
        <Title>{title}</Title>
        {description && <Desc>{description}</Desc>}
      </div>
      {actions}
    </Root>
  );
}
