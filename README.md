# 장기 (minj-janggi-frontend)

브라우저에서 두는 장기 웹 앱입니다. React, TypeScript, Vite, yarn, styled-components, antd, react-query, axios.
대국 저장과 장기 규칙 판정, 엔진(입문 · 초급 · 중급 · 상급)은 모두 서버(`minj-janggi-backend`)를 씁니다.

## 실행

```bash
yarn install            # Node 22.22 이상 (.nvmrc 참고)
yarn dev                # http://localhost:5173
```

백엔드는 `minj-janggi-deployments` 의 docker compose 로 띄웁니다. (기본 주소 `http://localhost:4001`)
주소를 바꾸려면 `.env.template` 을 참고해 `.env.local` 에 `VITE_API_ENDPOINT` 를 지정합니다.

```bash
yarn typecheck && yarn lint && yarn format:check && yarn build
```

## 서버와의 연동

- **게스트**: 처음 열면 서버가 게스트를 만들고 토큰을 발급합니다. 토큰은 브라우저 localStorage(`minj-janggi:guest-token`)에 보관하고 모든 요청에 `Authorization: Bearer` 로 보냅니다. 서버가 모르는 토큰이면 새 게스트를 만들어 한 번 다시 시도합니다. (토큰을 지우면 이전 대국을 볼 수 없습니다.)
- **규칙 판정**: 말을 고르면 서버(`POST /rules/legal-moves`)가 알려준 합법 수만 힌트로 보여주고, 수를 둘 때마다 점수 · 종료(외통 · 10점 이하 · 200수 · 점수가 뒤진 채 한수쉼)를 서버가 판정합니다.
- **엔진**: 상대 차례에 `POST /engine/best-move` 로 난이도에 맞는 수를 받습니다. 상급은 수 하나에 최대 약 10초 걸립니다.
- **저장**: 수를 두거나 대국이 끝날 때, 그리고 5초마다 `PUT /games/:id` 로 저장합니다. 서버가 수순을 규칙대로 다시 재생해서 맞지 않으면 거부하므로, 서버가 판정하기 전의 국면은 저장하지 않습니다.
- **설정**: 기물 표기 · 보드 테마 · 이동 힌트는 브라우저와 서버(`/users/me/settings`)에 함께 저장합니다.

## 규칙 요약

- 처음 **초 72점 · 한 73.5점**(후공 덤 1.5)이고 기물을 잃을 때마다 점수가 깎입니다. (졸 2 · 사 3 · 상 3 · 마 5 · 포 7 · 차 13)
- 어느 한 쪽이 **10점 이하**가 되면 그 자리에서 끝나고 점수로 승부합니다. **200수** 도달도 점수로 승부합니다. 두 장이 마주 보는 빅장은 대국을 끝내지 않습니다. 무승부는 없습니다.
- **한수쉼**은 장군이 아니면 할 수 있지만, **점수가 뒤진 채 쉬면 패배**합니다.
- 본시간 5분을 다 쓰면 초읽기 30초 3회, 모두 쓰면 시간패입니다. 기권도 할 수 있습니다.
