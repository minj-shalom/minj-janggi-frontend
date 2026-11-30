import { App, Button } from "antd";
import { Flag, Menu, Undo2 } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import styled from "styled-components";
import { Card, Spinner } from "@/components";
import { APP_PATHS, playPath, replayPath } from "@/constants";
import { createGame, getCapturedBy, opponentOf, type Game } from "@/domain/janggi";
import { useSettings } from "@/features/settings/store";
import { useDocumentTitle } from "@/hooks";
import { media } from "@/styles";
import { useGetGame, useSaveGame } from "../api";
import { Board, GameMenuModal, MoveList, PlayerBar, ResultModal } from "../components";
import { useGameSession } from "../hooks";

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
  width: min(100%, calc((100dvh - 300px) * 552 / 612));
  min-width: 280px;
  margin: 0 auto;
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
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
  const { game, mySide, selected, targets, lastMove, canUndo, selectPoint, undo, resign } = useGameSession(initialGame);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resultDismissed, setResultDismissed] = useState(false);
  useDocumentTitle("대국");

  const opponentSide = opponentOf(mySide);
  const finished = game.status === "finished";

  const confirmResign = () =>
    modal.confirm({
      title: "기권할까요?",
      content: "기권하면 이번 대국은 패배로 기록돼요.",
      okText: "기권",
      cancelText: "계속 두기",
      okButtonProps: { danger: true },
      centered: true,
      onOk: resign,
    });

  /** 같은 설정으로 새 대국 (상차림은 내 것 그대로, 상대는 다시 무작위) */
  const rematch = async () => {
    const next = createGame({
      id: crypto.randomUUID(),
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
            onPointClick={selectPoint}
          />
        </BoardWrap>
        <PlayerBar
          game={game}
          player={game.players[mySide]}
          captured={getCapturedBy(game.moves, mySide)}
          pieceStyle={settings.pieceStyle}
        />
        <Actions>
          <Button size="large" icon={<Undo2 size={18} />} disabled={!canUndo} onClick={undo}>
            무르기
          </Button>
          <Button size="large" icon={<Flag size={18} />} disabled={finished} onClick={confirmResign}>
            기권
          </Button>
          <Button size="large" icon={<Menu size={18} />} onClick={() => setMenuOpen(true)}>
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
        onReplay={() => navigate(replayPath(game.id))}
        onRematch={rematch}
        onHome={() => navigate(APP_PATHS.home)}
      />
    </Page>
  );
}

/** 대국 화면 (/play/:id) - 저장된 대국이 없으면 홈으로 */
export function PlayPage() {
  const { id = "" } = useParams();
  const { data: game, isPending } = useGetGame(id);

  if (isPending) return <Spinner />;
  if (!game) return <Navigate to={APP_PATHS.home} replace />;
  return <PlayScreen key={game.id} initialGame={game} />;
}
