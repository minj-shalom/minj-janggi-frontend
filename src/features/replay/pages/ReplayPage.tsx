import { Button } from "antd";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import styled from "styled-components";
import { Card, EmptyState, PageHeader, Spinner } from "@/components";
import { APP_PATHS, playPath } from "@/constants";
import {
  GAME_MOVE_LIMIT,
  LEVEL_LABELS,
  SIDE_LABELS,
  applyMove,
  formatScore,
  getHumanSide,
  getOutcome,
  getScores,
  type Board as BoardData,
  type Game,
} from "@/domain/janggi";
import { Board, MoveList } from "@/features/game/components";
import { useGetGame } from "@/features/game/api";
import { useSettings } from "@/features/settings/store";
import { media } from "@/styles";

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
  width: min(100%, calc((100dvh - 360px) * 552 / 612));
  min-width: 280px;
  margin: 0 auto;
`;

const Scores = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0 4px;
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;

  .cho {
    color: var(--cho);
  }
  .han {
    color: var(--han);
  }
  .step {
    color: var(--text-muted);
    font-weight: 600;
  }
`;

const Controls = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
`;

const Side = styled.aside`
  min-width: 0;
`;

/** 처음 판부터 수를 하나씩 적용해 수마다의 판을 미리 만들어 둬요 (boards[n] = n수 둔 뒤의 판) */
function buildBoards(game: Game): BoardData[] {
  const boards = [game.initialBoard];
  for (const move of game.moves) {
    const result = applyMove(boards[boards.length - 1], move);
    boards.push(result ? result.board : boards[boards.length - 1]);
  }
  return boards;
}

function ReplayScreen({ game }: { game: Game }) {
  const navigate = useNavigate();
  const settings = useSettings();
  const total = game.moves.length;
  const boards = useMemo(() => buildBoards(game), [game]);
  const [step, setStep] = useState(total);
  const [auto, setAuto] = useState(false);
  const mySide = getHumanSide(game);
  const outcome = getOutcome(game);

  const go = (next: number) => setStep(Math.min(total, Math.max(0, next)));

  // 자동 재생: 끝에 닿으면 저절로 멈춰요
  const playing = auto && step < total;
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), 900);
    return () => window.clearTimeout(id);
  }, [playing, step]);

  // 키보드: ← → 한 수씩, Home/End 처음·끝, 스페이스 재생
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("button, input, textarea")) return;
      if (e.key === "ArrowLeft") go(step - 1);
      else if (e.key === "ArrowRight") go(step + 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(total);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const board = boards[step];
  const scores = getScores(board);
  const lastMove = step > 0 ? game.moves[step - 1] : null;

  const togglePlay = () => {
    if (playing) return setAuto(false);
    if (step >= total) setStep(0);
    setAuto(true);
  };

  return (
    <>
      <PageHeader
        title="복기"
        description={`${LEVEL_LABELS[game.level]} · 내 진영 ${SIDE_LABELS[mySide]}${
          outcome ? ` · ${outcome === "win" ? "승" : "패"}` : ""
        } · ${total}수`}
      />
      <Page>
        <Main>
          <BoardWrap>
            <Board
              board={board}
              orientation={mySide}
              selected={null}
              targets={[]}
              lastMove={lastMove}
              pieceStyle={settings.pieceStyle}
              boardTheme={settings.boardTheme}
              showHints={false}
              interactive={false}
            />
          </BoardWrap>
          <Scores>
            <span className="cho">
              {SIDE_LABELS.cho} {formatScore(scores.cho)}점
            </span>
            <span className="step">
              {step} / {total}수 (최대 {GAME_MOVE_LIMIT})
            </span>
            <span className="han">
              {SIDE_LABELS.han} {formatScore(scores.han)}점
            </span>
          </Scores>
          <Controls>
            <Button
              size="large"
              aria-label="처음"
              icon={<ChevronsLeft size={18} />}
              disabled={step === 0}
              onClick={() => go(0)}
            />
            <Button
              size="large"
              aria-label="이전 수"
              icon={<ChevronLeft size={18} />}
              disabled={step === 0}
              onClick={() => go(step - 1)}
            />
            <Button
              size="large"
              type="primary"
              aria-label={playing ? "일시정지" : "자동 재생"}
              icon={playing ? <Pause size={18} /> : <Play size={18} />}
              disabled={total === 0}
              onClick={togglePlay}
            />
            <Button
              size="large"
              aria-label="다음 수"
              icon={<ChevronRight size={18} />}
              disabled={step === total}
              onClick={() => go(step + 1)}
            />
            <Button
              size="large"
              aria-label="끝"
              icon={<ChevronsRight size={18} />}
              disabled={step === total}
              onClick={() => go(total)}
            />
          </Controls>
          <Button onClick={() => navigate(APP_PATHS.history)}>기록으로</Button>
        </Main>
        <Side>
          <Card title="수순" description="수를 누르면 그 수로 이동해요 (← → 키도 돼요)">
            <MoveList
              moves={game.moves}
              pieceStyle={settings.pieceStyle}
              current={step}
              onSelect={(s) => {
                setAuto(false);
                go(s);
              }}
            />
          </Card>
        </Side>
      </Page>
    </>
  );
}

/** 복기 (/replay/:id) - 끝난 대국의 수순을 한 수씩 되짚어 봐요 */
export function ReplayPage() {
  const { id = "" } = useParams();
  const { data: game, isPending, isError } = useGetGame(id);

  if (isPending) return <Spinner />;
  if (isError || !game) {
    return (
      <EmptyState
        title="대국을 찾을 수 없어요"
        description="다른 브라우저에서 둔 대국이거나 삭제된 대국일 수 있어요."
        action={<Button onClick={() => window.history.back()}>돌아가기</Button>}
      />
    );
  }
  // 진행 중인 대국은 복기 대신 이어서 둬요
  if (game.status === "playing") return <Navigate to={playPath(game.id)} replace />;
  return <ReplayScreen key={game.id} game={game} />;
}
