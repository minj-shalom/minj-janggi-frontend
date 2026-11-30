import { Button } from "antd";
import { Play, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import styled from "styled-components";
import { Card, EmptyState, PageHeader, Spinner } from "@/components";
import { getErrorMessage } from "@/configs";
import { APP_PATHS, playPath, replayPath } from "@/constants";
import { LEVEL_LABELS, SIDE_LABELS, getHumanSide } from "@/domain/janggi";
import { useGetGameList } from "@/features/game/api";
import { GameRow } from "@/features/game/components";
import { formatRelative } from "@/utils";

const Layout = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
  margin: 0 auto;
`;

/** 짙은 먹색 면 위에 장기판 격자와 궁성 대각선을 옅게 깔았어요 */
const Hero = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 30px 26px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  color: #f5ecd9;
  background:
    linear-gradient(rgba(243, 213, 148, 0.07) 1px, transparent 1px) 0 0 / 40px 40px,
    linear-gradient(90deg, rgba(243, 213, 148, 0.07) 1px, transparent 1px) 0 0 / 40px 40px,
    linear-gradient(135deg, #3a2c1e, #231910);
  box-shadow:
    inset 0 0 0 1px rgba(243, 213, 148, 0.25),
    var(--shadow-card);

  &::after {
    content: "將";
    position: absolute;
    right: -6px;
    bottom: -34px;
    font-size: 160px;
    font-weight: 900;
    line-height: 1;
    color: rgba(243, 213, 148, 0.1);
    pointer-events: none;
  }

  h2 {
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  p {
    margin-top: 4px;
    color: #c9b999;
  }
  && .ant-btn {
    align-self: flex-start;
    border: 0;
    color: var(--ink);
    background: #f3d594;
  }
  && .ant-btn:hover {
    color: var(--ink);
    background: #ffe3a8;
  }
`;

const Resume = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  strong {
    display: block;
    color: var(--text-strong);
  }
  span {
    font-size: 13.5px;
    color: var(--text-muted);
  }
`;

const RECENT_COUNT = 3;

/** 홈 (/) - 새 대국, 이어하기, 최근 기록 */
export function HomePage() {
  const navigate = useNavigate();
  const { data: games, isPending, isError, error, refetch } = useGetGameList();

  if (isPending) return <Spinner />;
  if (isError) {
    return (
      <>
        <PageHeader title="장기" documentTitle="홈" />
        <Card>
          <EmptyState
            title="서버에 연결하지 못했어요"
            description={getErrorMessage(error)}
            action={<Button onClick={() => void refetch()}>다시 시도</Button>}
          />
        </Card>
      </>
    );
  }

  const playing = games?.find((g) => g.status === "playing");
  const recent = (games ?? []).filter((g) => g.status === "finished").slice(0, RECENT_COUNT);

  return (
    <>
      <PageHeader title="장기" documentTitle="홈" />
      <Layout>
        <Hero>
          <div>
            <h2>한 판 두실래요?</h2>
            <p>난이도와 상차림을 골라 바로 시작해요</p>
          </div>
          <Button type="primary" size="large" icon={<Plus size={18} />} onClick={() => navigate(APP_PATHS.newGame)}>
            새 대국 시작
          </Button>
        </Hero>

        {playing && (
          <Card>
            <Resume>
              <div>
                <strong>진행 중인 대국</strong>
                <span>
                  {LEVEL_LABELS[playing.level]} · 내 진영 {SIDE_LABELS[getHumanSide(playing)]} · {playing.moves.length}
                  수 · {formatRelative(playing.updatedAt)}
                </span>
              </div>
              <Button type="primary" icon={<Play size={16} />} onClick={() => navigate(playPath(playing.id))}>
                이어하기
              </Button>
            </Resume>
          </Card>
        )}

        <Card
          title="최근 기록"
          flush
          extra={
            <Button type="text" onClick={() => navigate(APP_PATHS.history)}>
              전체 보기
            </Button>
          }
        >
          {recent.length === 0 ? (
            <EmptyState title="아직 기록이 없어요" description="대국을 마치면 여기에 쌓여요" />
          ) : (
            recent.map((game) => <GameRow key={game.id} game={game} onClick={() => navigate(replayPath(game.id))} />)
          )}
        </Card>

        <Button type="link" onClick={() => navigate(APP_PATHS.help)}>
          장기 규칙이 궁금하다면
        </Button>
      </Layout>
    </>
  );
}
