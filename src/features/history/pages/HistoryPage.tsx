import { App, Button } from "antd";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { Card, EmptyState, PageHeader, Spinner } from "@/components";
import { getErrorMessage } from "@/configs";
import { APP_PATHS, playPath, replayPath } from "@/constants";
import { getOutcome } from "@/domain/janggi";
import { useDeleteGame, useGetGameList } from "@/features/game/api";
import { GameRow } from "@/features/game/components";

/** 기록 (/history) - 지난 대국 목록. 끝난 대국은 복기로, 진행 중인 대국은 이어하기로 들어가요 */
export function HistoryPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { data: games, isPending, isError, error, refetch } = useGetGameList();
  const { mutateAsync: deleteGame } = useDeleteGame();

  const remove = async (id: string) => {
    try {
      await deleteGame(id);
      message.success("대국을 삭제했어요");
    } catch (e) {
      message.error(getErrorMessage(e));
    }
  };

  const wins = games?.filter((g) => getOutcome(g) === "win").length ?? 0;
  const losses = games?.filter((g) => getOutcome(g) === "lose").length ?? 0;

  return (
    <>
      <PageHeader
        title="기록"
        description={games && games.length > 0 ? `${wins}승 ${losses}패 · 총 ${games.length}판` : undefined}
        actions={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => navigate(APP_PATHS.newGame)}>
            새 대국
          </Button>
        }
      />
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <Card flush>
          {isPending ? (
            <Spinner />
          ) : isError ? (
            <EmptyState
              title="기록을 불러오지 못했어요"
              description={getErrorMessage(error)}
              action={<Button onClick={() => refetch()}>다시 시도</Button>}
            />
          ) : games.length === 0 ? (
            <EmptyState title="아직 기록이 없어요" description="대국을 마치면 여기에 쌓여요" />
          ) : (
            games.map((game) => (
              <GameRow
                key={game.id}
                game={game}
                onClick={() => navigate(game.status === "playing" ? playPath(game.id) : replayPath(game.id))}
                onDelete={() => remove(game.id)}
              />
            ))
          )}
        </Card>
      </div>
    </>
  );
}
