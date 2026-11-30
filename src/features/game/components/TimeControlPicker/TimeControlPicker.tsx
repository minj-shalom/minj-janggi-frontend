import { Segmented } from "antd";
import styled from "styled-components";
import { TIME_CONTROL_CHOICES, type TimeControl } from "@/domain/janggi";

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 16px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.span`
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-strong);
`;

const Choices = styled(Segmented<number>)`
  &.ant-segmented {
    padding: 4px;
    border-radius: var(--radius-md);
    background: var(--bg-sunken);
    box-shadow: inset 0 0 0 1px var(--border);
  }
  .ant-segmented-item,
  .ant-segmented-thumb {
    border-radius: var(--radius-sm);
  }
  .ant-segmented-item {
    color: var(--text-mid);
    font-weight: 600;
  }
  .ant-segmented-item-label {
    min-height: 38px;
    padding: 0 4px;
    line-height: 38px;
    font-variant-numeric: tabular-nums;
  }
  .ant-segmented-item-selected,
  .ant-segmented-thumb {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  .ant-segmented-item-selected {
    color: var(--text-strong);
    font-weight: 700;
  }
` as typeof Segmented<number>;

interface TimeControlPickerProps {
  value: TimeControl;
  onChange: (value: TimeControl) => void;
}

/** 시간 규칙 선택 - 본시간 · 초읽기 시간 · 초읽기 횟수를 따로 골라요 */
export function TimeControlPicker({ value, onChange }: TimeControlPickerProps) {
  const fields: { key: keyof TimeControl; label: string; format: (n: number) => string }[] = [
    { key: "mainSeconds", label: "본시간", format: (n) => `${n / 60}분` },
    { key: "byoyomiSeconds", label: "초읽기 시간", format: (n) => `${n}초` },
    { key: "byoyomiPeriods", label: "초읽기 횟수", format: (n) => `${n}회` },
  ];

  return (
    <Root>
      {fields.map(({ key, label, format }) => (
        <Field key={key}>
          <Label>{label}</Label>
          <Choices
            block
            aria-label={label}
            value={value[key]}
            options={TIME_CONTROL_CHOICES[key].map((n) => ({ value: n, label: format(n) }))}
            onChange={(n) => onChange({ ...value, [key]: n })}
          />
        </Field>
      ))}
    </Root>
  );
}
