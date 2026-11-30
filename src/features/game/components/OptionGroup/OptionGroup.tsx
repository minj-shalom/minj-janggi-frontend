import type { ReactNode } from "react";
import styled from "styled-components";
import { mediaDown } from "@/styles";

const Grid = styled.div<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: 8px;

  ${mediaDown.sm} {
    grid-template-columns: repeat(${({ $columns }) => Math.min($columns, 2)}, minmax(0, 1fr));
  }
`;

const Option = styled.button<{ $selected: boolean; $wide?: boolean }>`
  grid-column: ${({ $wide }) => ($wide ? "1 / -1" : "auto")};
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-height: 52px;
  padding: 12px 14px;
  border: 0;
  border-radius: var(--radius-md);
  text-align: left;
  font-size: 15px;
  font-weight: 700;
  color: ${({ $selected }) => ($selected ? "var(--text-strong)" : "var(--text-mid)")};
  background: ${({ $selected }) => ($selected ? "var(--accent-soft)" : "var(--bg-sunken)")};
  box-shadow: ${({ $selected }) => ($selected ? "inset 0 0 0 2px var(--accent)" : "inset 0 0 0 1px var(--border)")};
  transition:
    background 0.15s ease,
    box-shadow 0.15s ease;

  small {
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-faint);
  }
`;

/** 카드 위쪽에 놓이는 그림 */
const Image = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin-bottom: 8px;
  padding: 10px;
  border-radius: var(--radius-sm);
  background: #e6c07f;
`;

export interface OptionItem<T extends string | number> {
  value: T;
  /** 카드 위쪽 그림 (선택) */
  image?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  /** 한 줄을 통째로 쓰는 항목 (선택) */
  wide?: boolean;
}

interface OptionGroupProps<T extends string | number> {
  value: T;
  options: OptionItem<T>[];
  columns?: number;
  onChange: (value: T) => void;
}

/** 카드형 단일 선택 */
export function OptionGroup<T extends string | number>({ value, options, columns = 2, onChange }: OptionGroupProps<T>) {
  return (
    <Grid $columns={columns} role="radiogroup">
      {options.map((option) => (
        <Option
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          $selected={option.value === value}
          $wide={option.wide}
          onClick={() => onChange(option.value)}
        >
          {option.image && <Image>{option.image}</Image>}
          {option.label}
          {option.description && <small>{option.description}</small>}
        </Option>
      ))}
    </Grid>
  );
}
