import { useEffect, useRef, useState } from 'react';
import GameLayout, { GameOverlay } from '../../components/GameLayout/GameLayout';

/* ------------------------------------------------------------------
   Snake — grid based, fixed-step simulation drawn on a canvas.
   ------------------------------------------------------------------ */

type Status = 'ready' | 'running' | 'paused' | 'over';
type Dir = 'up' | 'down' | 'left' | 'right';
type Point = { x: number; y: number };

type Game = {
  status: Status;
  snake: Point[]; // head first
  dir: Dir;
  queue: Dir[];
  food: Point | null;
  score: number;
  best: number;
  won: boolean;
  acc: number;
  eatPulse: number;
};

const COLS = 20;
const BEST_KEY = 'snakeHighScore';
const VECTORS: Record<Dir, Point> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

const COLORS = {
  bg: '#F7FBEA',
  dot: 'rgba(92, 122, 12, 0.16)',
  head: '#5C7A0C',
  tail: '#B5D65A',
  eye: '#FFFFFF',
  pupil: '#2A2740',
  food: '#FF8A3D',
  leaf: '#6A8E0E',
};

const readBest = () => {
  try {
    return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
};

const tickMs = (score: number) => Math.max(70, 150 - Math.floor(score / 50) * 10);
const levelOf = (score: number) => 1 + Math.floor(score / 50);

const randomFreeCell = (snake: Point[]): Point | null => {
  const taken = new Set(snake.map((p) => p.y * COLS + p.x));
  const free: number[] = [];
  for (let i = 0; i < COLS * COLS; i++) if (!taken.has(i)) free.push(i);
  if (!free.length) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  return { x: cell % COLS, y: Math.floor(cell / COLS) };
};

const newGame = (best: number): Game => {
  const snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  return { status: 'ready', snake, dir: 'right', queue: [], food: { x: 14, y: 10 }, score: 0, best, won: false, acc: 0, eatPulse: 0 };
};

const saveBest = (game: Game) => {
  if (game.score <= game.best) return;
  game.best = game.score;
  try {
    localStorage.setItem(BEST_KEY, String(game.score));
  } catch {
    /* storage unavailable */
  }
};

const step = (game: Game) => {
  const next = game.queue.shift();
  if (next) game.dir = next;

  const head = game.snake[0];
  const v = VECTORS[game.dir];
  const newHead = { x: head.x + v.x, y: head.y + v.y };
  const eating = game.food !== null && newHead.x === game.food.x && newHead.y === game.food.y;

  // The tail moves away this tick unless we are growing, so it doesn't count as a collision.
  const body = eating ? game.snake : game.snake.slice(0, -1);
  const hitWall = newHead.x < 0 || newHead.y < 0 || newHead.x >= COLS || newHead.y >= COLS;
  const hitSelf = body.some((p) => p.x === newHead.x && p.y === newHead.y);

  if (hitWall || hitSelf) {
    game.status = 'over';
    saveBest(game);
    return;
  }

  game.snake = [newHead, ...body];

  if (eating) {
    game.score += 10;
    game.eatPulse = 1;
    game.food = randomFreeCell(game.snake);
    if (!game.food) {
      game.won = true;
      game.status = 'over';
      saveBest(game);
    }
  }
};

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const draw = (ctx: CanvasRenderingContext2D, game: Game, size: number) => {
  const cell = size / COLS;

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = COLORS.dot;
  for (let y = 0; y < COLS; y++) {
    for (let x = 0; x < COLS; x++) {
      ctx.beginPath();
      ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, Math.max(1, cell * 0.06), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (game.food) {
    const pulse = 1 + Math.sin(performance.now() / 180) * 0.06;
    const fx = (game.food.x + 0.5) * cell;
    const fy = (game.food.y + 0.55) * cell;
    ctx.fillStyle = COLORS.food;
    ctx.beginPath();
    ctx.arc(fx, fy, cell * 0.34 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.leaf;
    ctx.beginPath();
    ctx.ellipse(fx + cell * 0.12, fy - cell * 0.36, cell * 0.12, cell * 0.06, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const n = game.snake.length;
  for (let i = n - 1; i >= 0; i--) {
    const p = game.snake[i];
    const inset = i === 0 ? cell * 0.06 : cell * 0.1;
    ctx.fillStyle = mix(COLORS.head, COLORS.tail, n > 1 ? i / (n - 1) : 0);
    roundRect(ctx, p.x * cell + inset, p.y * cell + inset, cell - inset * 2, cell - inset * 2, cell * 0.28);
    ctx.fill();
  }

  // Eyes looking where the snake is heading
  const head = game.snake[0];
  const v = VECTORS[game.dir];
  const cx = (head.x + 0.5) * cell;
  const cy = (head.y + 0.5) * cell;
  const side = { x: -v.y, y: v.x };
  [-1, 1].forEach((s) => {
    const ex = cx + v.x * cell * 0.14 + side.x * cell * 0.2 * s;
    const ey = cy + v.y * cell * 0.14 + side.y * cell * 0.2 * s;
    ctx.fillStyle = COLORS.eye;
    ctx.beginPath();
    ctx.arc(ex, ey, cell * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.pupil;
    ctx.beginPath();
    ctx.arc(ex + v.x * cell * 0.04, ey + v.y * cell * 0.04, cell * 0.06, 0, Math.PI * 2);
    ctx.fill();
  });

  if (game.eatPulse > 0) {
    ctx.strokeStyle = `rgba(255, 138, 61, ${game.eatPulse * 0.6})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, cell * (1.4 - game.eatPulse * 0.8), 0, Math.PI * 2);
    ctx.stroke();
  }
};

type Hud = { status: Status; score: number; best: number; length: number; won: boolean };
type Controls = { turn: (dir: Dir) => void; start: () => void; togglePause: () => void };
const noop = () => {};

const SnakeGame = () => {
  const screenRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game>(newGame(readBest()));
  const controlsRef = useRef<Controls>({ turn: noop, start: noop, togglePause: noop });
  const [hud, setHud] = useState<Hud>(() => ({
    status: 'ready',
    score: 0,
    best: gameRef.current.best,
    length: gameRef.current.snake.length,
    won: false,
  }));

  useEffect(() => {
    const screen = screenRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!screen || !canvas || !ctx) return;

    let game = gameRef.current;
    let size = 400;
    let dpr = 1;
    let frame = 0;
    let last = performance.now();
    let lastHud = '';

    const syncHud = () => {
      const key = `${game.status}|${game.score}|${game.best}|${game.snake.length}`;
      if (key === lastHud) return;
      lastHud = key;
      setHud({ status: game.status, score: game.score, best: game.best, length: game.snake.length, won: game.won });
    };

    const resize = () => {
      const rect = screen.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = rect.width;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };

    const start = (dir?: Dir) => {
      game = newGame(game.best);
      game.food = randomFreeCell(game.snake);
      game.status = 'running';
      if (dir && dir !== 'left') game.dir = dir;
      gameRef.current = game;
      last = performance.now();
      screen.focus({ preventScroll: true });
      syncHud();
    };

    const togglePause = () => {
      if (game.status === 'running') game.status = 'paused';
      else if (game.status === 'paused') {
        game.status = 'running';
        last = performance.now();
      }
      syncHud();
    };

    const turn = (dir: Dir) => {
      if (game.status === 'ready' || game.status === 'over') {
        start(dir);
        return;
      }
      if (game.status === 'paused') togglePause();
      // Compare with the last queued direction so two fast key presses can't reverse the snake.
      const lastDir = game.queue.length ? game.queue[game.queue.length - 1] : game.dir;
      if (dir === lastDir || dir === OPPOSITE[lastDir]) return;
      if (game.queue.length < 3) game.queue.push(dir);
    };

    controlsRef.current = { turn, start: () => start(), togglePause };

    const loop = (now: number) => {
      const dt = Math.min(now - last, 250);
      last = now;

      if (game.status === 'running') {
        game.acc += dt;
        const interval = tickMs(game.score);
        while (game.acc >= interval && game.status === 'running') {
          game.acc -= interval;
          step(game);
        }
        syncHud();
      }
      game.eatPulse = Math.max(0, game.eatPulse - dt / 300);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, game, size);
      frame = requestAnimationFrame(loop);
    };

    const KEY_DIRS: Record<string, Dir> = {
      ArrowUp: 'up', KeyW: 'up',
      ArrowDown: 'down', KeyS: 'down',
      ArrowLeft: 'left', KeyA: 'left',
      ArrowRight: 'right', KeyD: 'right',
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const onControl = !!target?.closest?.('button, a, input, textarea, select');
      const dir = KEY_DIRS[e.code];
      if (dir) {
        e.preventDefault();
        turn(dir);
      } else if ((e.code === 'Space' || e.code === 'Enter') && !onControl) {
        e.preventDefault();
        if (game.status === 'running' || game.status === 'paused') togglePause();
        else start();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
      }
    };

    // Swipe on the board
    let touchStart: Point | null = null;
    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      touchStart = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!touchStart) return;
      const dx = e.clientX - touchStart.x;
      const dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
        if (game.status === 'ready' || game.status === 'over') start();
        else togglePause();
        return;
      }
      if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left');
      else turn(dy > 0 ? 'down' : 'up');
    };

    const onVisibility = () => {
      if (document.hidden && game.status === 'running') togglePause();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(screen);
    resize();
    window.addEventListener('keydown', onKeyDown);
    screen.addEventListener('pointerdown', onPointerDown);
    screen.addEventListener('pointerup', onPointerUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onVisibility);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      screen.removeEventListener('pointerdown', onPointerDown);
      screen.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onVisibility);
    };
  }, []);

  const controls = controlsRef;
  const { status } = hud;

  return (
    <GameLayout
      number="01"
      title="Snake"
      description="Eat the fruit, grow longer and don't bite yourself. Every 50 points the snake gets a little faster."
      tone="lime"
      stats={[
        { label: 'Score', value: hud.score },
        { label: 'Best', value: hud.best },
        { label: 'Length', value: hud.length },
      ]}
      actions={
        <>
          <button type="button" className="btn btnPrimary" onClick={() => controls.current.start()}>
            {status === 'running' || status === 'paused' ? 'Restart' : status === 'over' ? 'Play again' : 'Start'}
          </button>
          <button
            type="button"
            className="btn btnSecondary"
            onClick={() => controls.current.togglePause()}
            disabled={status !== 'running' && status !== 'paused'}
          >
            {status === 'paused' ? 'Resume' : 'Pause'}
          </button>
        </>
      }
      controls={[
        { keys: ['←', '↑', '↓', '→'], label: 'Move' },
        { keys: ['W', 'A', 'S', 'D'], label: 'Move (alt)' },
        { keys: ['Space'], label: 'Pause / resume' },
        { keys: ['Swipe'], label: 'Move on mobile' },
      ]}
    >
      <div
        ref={screenRef}
        className="gm-screen gm-screen--square"
        tabIndex={0}
        role="application"
        aria-label="Snake board. Use the arrow keys or swipe to move."
      >
        <canvas ref={canvasRef} />

        {status === 'ready' && (
          <GameOverlay title="Ready to play?" text="Press an arrow key, swipe or hit Start.">
            <button type="button" className="btn btnPrimary" onClick={() => controls.current.start()}>
              Start
            </button>
          </GameOverlay>
        )}
        {status === 'paused' && (
          <GameOverlay title="Paused" text={`Level ${levelOf(hud.score)} · ${hud.length} long`}>
            <button type="button" className="btn btnPrimary" onClick={() => controls.current.togglePause()}>
              Resume
            </button>
          </GameOverlay>
        )}
        {status === 'over' && (
          <GameOverlay
            title={hud.won ? 'You filled the board!' : `Game over · ${hud.score}`}
            text={hud.score > 0 && hud.score >= hud.best ? 'New personal best!' : `Best: ${hud.best}`}
          >
            <button type="button" className="btn btnPrimary" onClick={() => controls.current.start()}>
              Play again
            </button>
          </GameOverlay>
        )}
      </div>

      <div className="gm-touch gm-touch--dpad" aria-label="Direction pad">
        {(
          [
            ['up', 'fa-arrow-up'],
            ['left', 'fa-arrow-left'],
            ['down', 'fa-arrow-down'],
            ['right', 'fa-arrow-right'],
          ] as const
        ).map(([dir, icon]) => (
          <button
            key={dir}
            type="button"
            className={`gm-touchBtn ${dir}`}
            aria-label={`Move ${dir}`}
            onPointerDown={(e) => {
              e.preventDefault();
              controls.current.turn(dir);
            }}
          >
            <i className={`fas ${icon}`} aria-hidden="true" />
          </button>
        ))}
      </div>
    </GameLayout>
  );
};

export default SnakeGame;
