import { Alert, App, Button } from "antd";
import { Flag, Menu, Pause, Undo2 } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import styled from "styled-components";
import { Card, Spinner } from "@/components";
import { APP_PATHS, playPath, replayPath } from "@/constants";
import { GAME_MOVE_LIMIT, createGame, formatScore, getCapturedBy, opponentOf, type Game } from "@/domain/janggi";
import { useSettings } from "@/features/settings/store";
import { useDocumentTitle } from "@/hooks";
import { media } from "@/styles";
import { useGetGame, useSaveGame } from "../api";
import { Board, CheckFlash, CheckNotice, GameMenuModal, MoveList, PlayerBar, ResultModal } from "../components";
import { useGameSession } from "../hooks";
import { createUuid } from "@/utils";

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 620px;
  margin: 0 auto;

  ${media.lg} {
    display: grid;
    grid-template-columns: minmax(0, 620px) 300px;
    align-items: start;
    gap: 24px;
    max-width: none;
    justify-content: center;
  }
`;

const Main = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
`;

const BoardWrap = styled.div`
  position: relative;
  width: min(100%, calc((100dvh - 340px) * 552 / 612));
  min-width: 280px;
  margin: 0 auto;
`;

/** 수 카운터 · 규칙 안내 한 줄 */
const Meta = styled.div<{ $warn: boolean }>`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 0 4px;
  font-size: 12.5px;
  font-weight: 600;
  color: ${({ $warn }) => ($warn ? "var(--danger)" : "var(--text-muted)")};
  font-variant-numeric: tabular-nums;
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;

  .ant-btn {
    padding-inline: 6px;
  }
`;

const Side = styled.aside`
  display: none;

  ${media.lg} {
    display: block;
  }
`;

interface PlayScreenProps {
  initialGame: Game;
}

function PlayScreen({ initialGame }: PlayScreenProps) {
  const navigate = useNavigate();
  const { modal } = App.useApp();
  const settings = useSettings();
  const { mutateAsync: saveGame } = useSaveGame();
  const session = useGameSession(initialGame);
  const {
    game,
    mySide,
    selected,
    targets,
    lastMove,
    scores,
    canUndo,
    canPass,
    thinking,
    checkedSide,
    checkAt,
    movable,
  } = session;
  const [menuOpen, setMenuOpen] = useState(false);
  const [resultDismissed, setResultDismissed] = useState(false);
  useDocumentTitle("대국");

  const opponentSide = opponentOf(mySide);
  const finished = game.status === "finished";
  const movesLeft = GAME_MOVE_LIMIT - game.moves.length;

  const confirmResign = () =>
    modal.confirm({
      title: "기권할까요?",
      content: "기권하면 이번 대국은 패배로 기록돼요.",
      okText: "기권",
      cancelText: "계속 두기",
      okButtonProps: { danger: true },
      centered: true,
      onOk: session.resign,
    });

  /** 점수가 뒤진 채로 쉬면 패배하므로 그때만 한 번 더 물어봐요 */
  const confirmPass = () => {
    if (scores[mySide] >= scores[opponentSide]) return session.pass();
    modal.confirm({
      title: "한수쉼을 하면 패배해요",
      content: `내 점수(${formatScore(scores[mySide])}점)가 상대(${formatScore(scores[opponentSide])}점)보다 낮은 상태에서 한수쉼을 하면 그 자리에서 패배해요. 그래도 쉴까요?`,
      okText: "한수쉼 (패배)",
      cancelText: "계속 두기",
      okButtonProps: { danger: true },
      centered: true,
      onOk: session.pass,
    });
  };

  /** 복기는 서버에 저장된 대국을 보여주므로, 끝난 대국이 저장된 것을 확인하고 이동해요 (저장 실패 시 이동하지 않고 알려줘요) */
  const goReplay = async () => {
    try {
      await saveGame(game);
    } catch {
      // 오류 안내는 저장 훅이 이미 보여줘요
      return;
    }
    navigate(replayPath(game.id));
  };

  /** 같은 설정으로 새 대국 (양쪽 상차림도 그대로) */
  const rematch = async () => {
    const next = createGame({
      id: createUuid(),
      now: Date.now(),
      level: game.level,
      mySide,
      mySetup: game.setups[mySide],
      opponentSetup: game.setups[opponentSide],
      timeControl: game.timeControl,
    });
    await saveGame(next);
    setResultDismissed(false);
    navigate(playPath(next.id));
  };

  return (
    <Page>
      <Main>
        <PlayerBar
          game={game}
          player={game.players[opponentSide]}
          captured={getCapturedBy(game.moves, opponentSide)}
          pieceStyle={settings.pieceStyle}
          score={scores[opponentSide]}
          opponentScore={scores[mySide]}
          thinking={thinking}
        />
        <BoardWrap>
          <Board
            board={game.board}
            orientation={mySide}
            selected={selected}
            targets={targets}
            lastMove={lastMove}
            pieceStyle={settings.pieceStyle}
            boardTheme={settings.boardTheme}
            showHints={settings.moveHints}
            interactive={!finished}
            checkAt={checkAt}
            movable={movable}
            onPointClick={session.selectPoint}
          />
          {/* 장군이 생길 때마다(수가 바뀔 때마다) 다시 재생 */}
          <CheckFlash key={game.moves.length} checkedSide={checkedSide} mySide={mySide} />
        </BoardWrap>
        {!finished && <CheckNotice checkedSide={checkedSide} mySide={mySide} />}
        <Meta $warn={!finished && movesLeft <= 20}>
          <span>
            수 {game.moves.length} / {GAME_MOVE_LIMIT}
          </span>
          <span>
            {!finished && movesLeft <= 20 ? `${movesLeft}수 뒤 점수로 승부해요` : "10점 이하가 되면 점수로 승부"}
          </span>
        </Meta>
        {session.positionError && !finished && (
          <Alert
            type="error"
            showIcon
            message="규칙을 확인하지 못했어요"
            description={session.positionError}
            action={
              <Button size="small" onClick={session.retryPosition}>
                다시 시도
              </Button>
            }
          />
        )}
        {session.engineError && !finished && (
          <Alert
            type="error"
            showIcon
            message="상대의 수를 받지 못했어요"
            description={session.engineError}
            action={
              <Button size="small" onClick={session.retryEngine}>
                다시 시도
              </Button>
            }
          />
        )}
        <PlayerBar
          game={game}
          player={game.players[mySide]}
          captured={getCapturedBy(game.moves, mySide)}
          pieceStyle={settings.pieceStyle}
          score={scores[mySide]}
          opponentScore={scores[opponentSide]}
        />
        <Actions>
          <Button size="large" icon={<Undo2 size={17} />} disabled={!canUndo} onClick={session.undo}>
            무르기
          </Button>
          <Button size="large" icon={<Pause size={17} />} disabled={!canPass} onClick={confirmPass}>
            한수쉼
          </Button>
          <Button size="large" icon={<Flag size={17} />} disabled={finished} onClick={confirmResign}>
            기권
          </Button>
          <Button size="large" icon={<Menu size={17} />} onClick={() => setMenuOpen(true)}>
            메뉴
          </Button>
        </Actions>
      </Main>

      <Side>
        <Card title="수순" description={`${game.moves.length}수`}>
          <MoveList moves={game.moves} pieceStyle={settings.pieceStyle} />
        </Card>
      </Side>

      <GameMenuModal open={menuOpen} onClose={() => setMenuOpen(false)} onHome={() => navigate(APP_PATHS.home)} />
      <ResultModal
        game={game}
        open={finished && !resultDismissed}
        onClose={() => setResultDismissed(true)}
        onReplay={goReplay}
        onRematch={rematch}
        onHome={() => navigate(APP_PATHS.home)}
      />
    </Page>
  );
}

/** 대국 화면 (/play/:id) - 저장된 대국이 없으면 홈으로 */
export function PlayPage() {
  const { id = "" } = useParams();
  const { data: game, isPending, isError } = useGetGame(id);

  if (isPending) return <Spinner />;
  if (isError) return <Navigate to={APP_PATHS.home} replace />;
  if (!game) return <Navigate to={APP_PATHS.home} replace />;
  return <PlayScreen key={game.id} initialGame={game} />;
}
