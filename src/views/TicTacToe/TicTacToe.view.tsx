import { useEffect, useState } from 'react';
import GameLayout from '../../components/GameLayout/GameLayout';

/* ------------------------------------------------------------------
   Tic Tac Toe — you (X) against the computer (O).
   ------------------------------------------------------------------ */

type Mark = 'X' | 'O';
type Cell = Mark | null;
type Board = Cell[];
type Difficulty = 'easy' | 'medium' | 'hard';
type Result = { winner: Mark | null; line: number[] } | null;

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const AI_DELAY_MS = 450;
// Chance the computer plays a random move instead of the best one.
const MISTAKE_RATE: Record<Difficulty, number> = { easy: 0.65, medium: 0.3, hard: 0 };

const emptyBoard = (): Board => Array(9).fill(null);

const getResult = (board: Board): Result => {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { winner: board[a], line };
  }
  if (board.every(Boolean)) return { winner: null, line: [] };
  return null;
};

const minimax = (board: Board, depth: number, maximizing: boolean, alpha: number, beta: number): number => {
  const result = getResult(board);
  if (result) {
    if (result.winner === 'O') return 10 - depth;
    if (result.winner === 'X') return depth - 10;
    return 0;
  }

  let best = maximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = maximizing ? 'O' : 'X';
    const score = minimax(board, depth + 1, !maximizing, alpha, beta);
    board[i] = null;
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, score);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, score);
    }
    if (beta <= alpha) break;
  }
  return best;
};

const chooseMove = (board: Board, difficulty: Difficulty): number => {
  const free = board.flatMap((cell, i) => (cell ? [] : [i]));
  if (!free.length) return -1;
  if (Math.random() < MISTAKE_RATE[difficulty]) return free[Math.floor(Math.random() * free.length)];

  const scratch = [...board];
  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  for (const i of free) {
    scratch[i] = 'O';
    const score = minimax(scratch, 0, false, -Infinity, Infinity);
    scratch[i] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [i];
    } else if (score === bestScore) {
      bestMoves.push(i);
    }
  }
  // Pick randomly between equally good moves so games don't repeat.
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
};

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

const TicTacToeView = () => {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [starter, setStarter] = useState<Mark>('X');
  const [turn, setTurn] = useState<Mark>('X');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [scores, setScores] = useState({ you: 0, draws: 0, cpu: 0 });

  const result = getResult(board);
  const roundOver = result !== null;
  const cpuTurn = turn === 'O' && !roundOver;

  const play = (index: number, mark: Mark) => {
    const next = [...board];
    next[index] = mark;
    setBoard(next);

    const outcome = getResult(next);
    if (outcome) {
      setScores((s) =>
        outcome.winner === 'X' ? { ...s, you: s.you + 1 }
          : outcome.winner === 'O' ? { ...s, cpu: s.cpu + 1 }
          : { ...s, draws: s.draws + 1 }
      );
    } else {
      setTurn(mark === 'X' ? 'O' : 'X');
    }
  };

  // Computer move
  useEffect(() => {
    if (!cpuTurn) return;
    const timer = setTimeout(() => {
      const move = chooseMove(board, difficulty);
      if (move >= 0) play(move, 'O');
    }, AI_DELAY_MS);
    return () => clearTimeout(timer);
    // `play` only closes over `board`, which is already a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpuTurn, board, difficulty]);

  const newRound = () => {
    // Whoever didn't start the last round starts the next one.
    const nextStarter: Mark = starter === 'X' ? 'O' : 'X';
    setStarter(nextStarter);
    setTurn(nextStarter);
    setBoard(emptyBoard());
  };

  const resetAll = () => {
    setScores({ you: 0, draws: 0, cpu: 0 });
    setStarter('X');
    setTurn('X');
    setBoard(emptyBoard());
  };

  const status = !result
    ? cpuTurn
      ? <>Computer is thinking…</>
      : <>Your turn — place an <b>X</b></>
    : result.winner === 'X'
      ? <>You win this round!</>
      : result.winner === 'O'
        ? <>The computer wins this round.</>
        : <>It's a draw.</>;

  return (
    <GameLayout
      number="02"
      title="Tic Tac Toe"
      description="You play X, the computer plays O. Get three in a row — on Hard, a draw is already a good result."
      tone="violet"
      stats={[
        { label: 'You', value: scores.you },
        { label: 'Draws', value: scores.draws },
        { label: 'Computer', value: scores.cpu },
      ]}
      actions={
        <>
          <div className="gm-segment" role="group" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={difficulty === d.id}
                disabled={cpuTurn}
                onClick={() => setDifficulty(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btnPrimary" onClick={newRound}>
            {roundOver ? 'Next round' : 'Restart round'}
          </button>
          <button type="button" className="btn btnSecondary" onClick={resetAll}>
            Reset scores
          </button>
        </>
      }
      controls={[
        { keys: ['Click', 'Tap'], label: 'Place your X' },
        { keys: ['Tab'], label: 'Move between cells' },
        { keys: ['Enter'], label: 'Place with keyboard' },
      ]}
    >
      <p className="ttt-status" role="status" aria-live="polite">
        {status}
      </p>

      <div className="ttt-board" role="group" aria-label="Board">
        {board.map((cell, index) => {
          const isWin = !!result?.line.includes(index);
          return (
            <button
              key={index}
              type="button"
              className={`ttt-cell ${isWin ? 'isWin' : ''}`}
              disabled={!!cell || roundOver || cpuTurn}
              onClick={() => play(index, 'X')}
              aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${cell ? `: ${cell}` : ''}`}
            >
              {cell === 'X' && <span className="x">×</span>}
              {cell === 'O' && <span className="o">○</span>}
            </button>
          );
        })}
      </div>
    </GameLayout>
  );
};

export default TicTacToeView;
