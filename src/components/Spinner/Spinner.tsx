import { Spin } from "antd";
import styled from "styled-components";

const Root = styled.div`
  display: grid;
  place-items: center;
  min-height: 240px;
`;

/** 가운데 로딩 표시 */
export function Spinner() {
  return (
    <Root>
      <Spin />
    </Root>
  );
}
