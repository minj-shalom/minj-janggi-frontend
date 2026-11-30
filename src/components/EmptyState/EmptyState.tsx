import styled from "styled-components";
import { Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const Root = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 20px;
  text-align: center;
  color: var(--text-muted);
`;

const IconBox = styled.div`
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  color: var(--accent-strong);
  background: var(--accent-soft);
`;

const Title = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: var(--text-strong);
`;

const Desc = styled.p`
  max-width: 320px;
  font-size: 14px;
  line-height: 1.6;
`;

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
}

/** 비어 있는 화면 · 준비 중 안내 */
export function EmptyState({ title, description, icon: Icon = Inbox, action }: EmptyStateProps) {
  return (
    <Root>
      <IconBox>
        <Icon size={24} />
      </IconBox>
      <Title>{title}</Title>
      {description && <Desc>{description}</Desc>}
      {action}
    </Root>
  );
}
