### 빌드: Vite 로 정적 파일 생성 (결과물은 CPU 와 무관하므로 러너 네이티브로 실행) ###
# 프론트 도구가 Node 22.22 이상을 요구 (.nvmrc 는 24)
FROM --platform=$BUILDPLATFORM node:22 AS build
WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
# VITE_ 변수는 빌드 시점에 번들에 박힘 (컨테이너 실행 시 환경변수로는 바꿀 수 없음)
ARG VITE_API_ENDPOINT
ENV VITE_API_ENDPOINT=$VITE_API_ENDPOINT
RUN yarn build

### 프로덕션: 정적 파일만 nginx 로 서빙 ###
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
