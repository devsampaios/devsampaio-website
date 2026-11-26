import { useCallback, useEffect, useRef, useState } from 'react';

type Obstacle = { id: number; x: number; h: number };

type RunnerState = {
  status: 'ready' | 'running' | 'over';
  y: number;
  vy: number;
  obstacles: Obstacle[];
  ticks: number;
  best: number;
};

const TICK_MS = 30;
const GRAVITY = 1.5;
const JUMP_VELOCITY = 15;
// Player box (px): x 40..64, height 32. Hitbox is slightly forgiving.
const PLAYER_LEFT = 43;
const PLAYER_RIGHT = 61;
const OBSTACLE_WIDTH = 20;
const BEST_KEY = 'miniRunnerBest';

let nextId = 1;

const readBest = () => {
  try {
    return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
};

const randomHeight = () => 20 + Math.floor(Math.random() * 14);
const randomGap = () => 170 + Math.floor(Math.random() * 160);

/**
 * Small playable runner used as the "Runner" card preview on the home page.
 * Click / tap (or Space / Enter while focused) to start and to jump.
 */
const MiniRunner = () => {
  const stageRef = useRef<HTMLButtonElement>(null);
  const [game, setGame] = useState<RunnerState>(() => ({
    status: 'ready',
    y: 0,
    vy: 0,
    obstacles: [],
    ticks: 0,
    best: readBest(),
  }));

  const running = game.status === 'running';

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      const width = stageRef.current?.clientWidth ?? 360;

      setGame((prev) => {
        if (prev.status !== 'running') return prev;

        const speed = 5 + Math.min(5, prev.ticks / 300);
        let vy = prev.vy - GRAVITY;
        let y = prev.y + vy;
        if (y <= 0) {
          y = 0;
          vy = 0;
        }

        const obstacles = prev.obstacles
          .map((o) => ({ ...o, x: o.x - speed }))
          .filter((o) => o.x > -OBSTACLE_WIDTH - 10);

        if (obstacles.length < 3) {
          const lastX = obstacles.length ? obstacles[obstacles.length - 1].x : 0;
          obstacles.push({ id: nextId++, x: Math.max(lastX, width) + randomGap(), h: randomHeight() });
        }

        const hit = obstacles.some(
          (o) => o.x < PLAYER_RIGHT && o.x + OBSTACLE_WIDTH > PLAYER_LEFT && y < o.h - 3
        );

        if (hit) {
          const score = Math.floor(prev.ticks / 10);
          const best = Math.max(prev.best, score);
          if (best > prev.best) {
            try {
              localStorage.setItem(BEST_KEY, String(best));
            } catch {
              /* storage unavailable: keep best in memory only */
            }
          }
          return { ...prev, status: 'over', y, vy: 0, obstacles, best };
        }

        return { ...prev, y, vy, obstacles, ticks: prev.ticks + 1 };
      });
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [running]);

  const handlePress = useCallback(() => {
    setGame((prev) => {
      if (prev.status !== 'running') {
        const width = stageRef.current?.clientWidth ?? 360;
        return {
          ...prev,
          status: 'running',
          y: 0,
          vy: 0,
          ticks: 0,
          obstacles: [{ id: nextId++, x: width + 20, h: 24 }],
        };
      }
      if (prev.y === 0) return { ...prev, vy: JUMP_VELOCITY };
      return prev;
    });
  }, []);

  const score = Math.floor(game.ticks / 10);

  return (
    <button
      ref={stageRef}
      type="button"
      className="hm-gameScreen hm-runner"
      onPointerDown={(e) => {
        e.preventDefault();
        handlePress();
      }}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handlePress();
        }
      }}
      aria-label={running ? 'Jump' : 'Start the Runner mini game'}
    >
      <span className="hm-runnerHud hm-runnerHud--score">SCORE {score}</span>
      <span className="hm-runnerHud hm-runnerHud--best">BEST {game.best}</span>
      <span className="hm-runnerGround" />
      <svg
        className={`hm-runnerPlayer ${running ? (game.y > 0 ? 'isJumping' : 'isRunning') : ''}`}
        style={{ bottom: 34 + game.y }}
        viewBox="0 0 24 32"
        aria-hidden="true"
      >
        <circle cx="14" cy="5" r="4" />
        <path d="M13 9 L11 19" />
        <path className="armA" d="M12.5 12 L7 16" />
        <path className="armB" d="M12.5 12 L18 15" />
        <path className="legA" d="M11 19 L7 31" />
        <path className="legB" d="M11 19 L16 31" />
      </svg>
      {game.obstacles.map((o) => (
        <span key={o.id} className="hm-runnerObstacle" style={{ left: o.x, height: o.h }} />
      ))}
      {!running && (
        <span className="hm-runnerOverlay">
          <strong>{game.status === 'over' ? `Game over · ${score} pts` : 'Press start'}</strong>
          <span>Click / tap to jump</span>
        </span>
      )}
    </button>
  );
};

export default MiniRunner;
