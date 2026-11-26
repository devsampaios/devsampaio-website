import { useEffect, useRef, useState } from 'react';
import GameLayout, { GameOverlay } from '../../components/GameLayout/GameLayout';

/* ------------------------------------------------------------------
   Stick Runner — endless runner drawn on a canvas.
   World units: the canvas is always 300 units tall; its width in units
   follows the element's aspect ratio. y grows upwards from the ground.
   ------------------------------------------------------------------ */

type Status = 'ready' | 'running' | 'paused' | 'over';
type ObstacleKind = 'crate' | 'tall' | 'double' | 'drone' | 'highDrone';
type Obstacle = { kind: ObstacleKind; x: number; w: number; h: number; bottom: number };

type Game = {
  status: Status;
  width: number;
  y: number;
  vy: number;
  ducking: boolean;
  jumpHeld: boolean;
  distance: number;
  speed: number;
  phase: number;
  time: number;
  spawnIn: number;
  obstacles: Obstacle[];
  best: number;
};

const WORLD_H = 300;
const GROUND = 248; // canvas y of the ground line
const PLAYER_X = 90;
const GRAVITY = 2600;
const FAST_FALL = 2800;
const JUMP_VELOCITY = 860;
const SHORT_HOP_VELOCITY = 360;
const START_SPEED = 360;
const MAX_SPEED = 780;
const ACCELERATION = 9;
const BEST_KEY = 'stickRunnerBest';

const COLORS = {
  ink: '#2A2740',
  skyTop: '#FFF6EE',
  skyBottom: '#FDE8D8',
  sun: '#FFD9B8',
  hillFar: '#ECE6FF',
  hillNear: '#FBDCC6',
  ground: '#FFE3CC',
  groundLine: '#FF8A3D',
  groundDash: '#F8CBA8',
  crate: '#8B6CFF',
  crateDark: '#6C4CF5',
  crateLight: '#B3A1FF',
  drone: '#6C4CF5',
};

const readBest = () => {
  try {
    return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
};

const scoreOf = (game: Game) => Math.floor(game.distance / 12);
const levelOf = (score: number) => 1 + Math.floor(score / 200);

const newGame = (width: number, best: number): Game => ({
  status: 'ready',
  width,
  y: 0,
  vy: 0,
  ducking: false,
  jumpHeld: false,
  distance: 0,
  speed: START_SPEED,
  phase: 0,
  time: 0,
  spawnIn: 520,
  obstacles: [],
  best,
});

/* ---------------- obstacles ---------------- */

const spawnObstacle = (game: Game): Obstacle => {
  const score = scoreOf(game);
  const roll = Math.random();
  const x = game.width + 30;

  if (score >= 450 && roll < 0.12) return { kind: 'highDrone', x, w: 40, h: 16, bottom: 66 };
  if (score >= 250 && roll < 0.32) return { kind: 'drone', x, w: 40, h: 16, bottom: 36 };
  if (score >= 150 && roll > 0.86) return { kind: 'double', x, w: 58, h: 30, bottom: 0 };
  if (roll > 0.6) return { kind: 'tall', x, w: 30, h: 46, bottom: 0 };
  return { kind: 'crate', x, w: 28, h: 30, bottom: 0 };
};

const nextGap = (game: Game) => Math.max(300, game.speed * (0.95 + Math.random() * 0.85));

const playerBox = (game: Game) => {
  if (game.ducking && game.y === 0) {
    return { left: PLAYER_X - 12, right: PLAYER_X + 20, bottom: 0, top: 30 };
  }
  return { left: PLAYER_X - 9, right: PLAYER_X + 11, bottom: game.y, top: game.y + 58 };
};

const hits = (game: Game, o: Obstacle) => {
  const p = playerBox(game);
  const left = o.x + 3;
  const right = o.x + o.w - 3;
  const bottom = o.bottom + 2;
  const top = o.bottom + o.h - 2;
  return p.left < right && p.right > left && p.bottom < top && p.top > bottom;
};

/* ---------------- simulation ---------------- */

const step = (game: Game, dt: number) => {
  game.time += dt;
  game.speed = Math.min(MAX_SPEED, game.speed + ACCELERATION * dt);

  const dx = game.speed * dt;
  game.distance += dx;
  game.phase += dx / 22;

  // Vertical physics: gravity, variable jump height and fast fall while ducking.
  game.vy -= (GRAVITY + (game.ducking && game.y > 0 ? FAST_FALL : 0)) * dt;
  game.y += game.vy * dt;
  if (game.y <= 0) {
    game.y = 0;
    game.vy = 0;
  }

  for (const o of game.obstacles) {
    o.x -= o.kind === 'drone' || o.kind === 'highDrone' ? dx * 1.12 : dx;
  }
  game.obstacles = game.obstacles.filter((o) => o.x + o.w > -40);

  game.spawnIn -= dx;
  if (game.spawnIn <= 0) {
    game.obstacles.push(spawnObstacle(game));
    game.spawnIn = nextGap(game);
  }

  if (game.obstacles.some((o) => hits(game, o))) {
    game.status = 'over';
    const score = scoreOf(game);
    if (score > game.best) {
      game.best = score;
      try {
        localStorage.setItem(BEST_KEY, String(score));
      } catch {
        /* storage unavailable: keep best in memory */
      }
    }
  }
};

/* ---------------- drawing ---------------- */

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const drawHills = (
  ctx: CanvasRenderingContext2D,
  width: number,
  offset: number,
  base: number,
  amp: number,
  wave: number,
  color: string
) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND);
  for (let x = 0; x <= width + 10; x += 10) {
    const t = (x + offset) / wave;
    ctx.lineTo(x, base - Math.sin(t) * amp - Math.sin(t * 2.3) * amp * 0.35);
  }
  ctx.lineTo(width, GROUND);
  ctx.closePath();
  ctx.fill();
};

const drawCloud = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.beginPath();
  ctx.arc(x, y, 14 * s, 0, Math.PI * 2);
  ctx.arc(x + 16 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 36 * s, y, 13 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x, y, 36 * s, 13 * s);
};

const drawScenery = (ctx: CanvasRenderingContext2D, game: Game) => {
  const { width, distance } = game;

  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, GROUND);

  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(width * 0.78, 74, 34, 0, Math.PI * 2);
  ctx.fill();

  const cloudSpan = width + 240;
  [
    [60, 60, 1],
    [330, 92, 0.75],
    [560, 48, 1.15],
    [820, 84, 0.85],
  ].forEach(([baseX, y, s]) => {
    const x = ((((baseX - distance * 0.06) % cloudSpan) + cloudSpan) % cloudSpan) - 120;
    drawCloud(ctx, x, y, s);
  });

  drawHills(ctx, width, distance * 0.12, 196, 22, 120, COLORS.hillFar);
  drawHills(ctx, width, distance * 0.3 + 400, 222, 16, 80, COLORS.hillNear);

  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND, width, WORLD_H - GROUND);
  ctx.fillStyle = COLORS.groundLine;
  ctx.fillRect(0, GROUND - 1.5, width, 3);

  ctx.fillStyle = COLORS.groundDash;
  const dashOffset = distance % 46;
  for (let x = -dashOffset; x < width; x += 46) {
    roundRect(ctx, x, GROUND + 16, 22, 4, 2);
    ctx.fill();
    roundRect(ctx, x + 23, GROUND + 34, 12, 4, 2);
    ctx.fill();
  }
};

const drawCrate = (ctx: CanvasRenderingContext2D, x: number, w: number, h: number) => {
  const top = GROUND - h;
  ctx.fillStyle = COLORS.crate;
  roundRect(ctx, x, top, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = COLORS.crateLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 5, top + 5);
  ctx.lineTo(x + w - 5, top + h - 5);
  ctx.moveTo(x + w - 5, top + 5);
  ctx.lineTo(x + 5, top + h - 5);
  ctx.stroke();
  ctx.strokeStyle = COLORS.crateDark;
  roundRect(ctx, x + 1, top + 1, w - 2, h - 2, 5);
  ctx.stroke();
};

const drawDrone = (ctx: CanvasRenderingContext2D, o: Obstacle, time: number) => {
  const top = GROUND - o.bottom - o.h;
  const cx = o.x + o.w / 2;
  ctx.fillStyle = COLORS.drone;
  roundRect(ctx, o.x + 6, top + 4, o.w - 12, o.h - 4, 6);
  ctx.fill();
  ctx.fillStyle = '#C8F135';
  ctx.beginPath();
  ctx.arc(cx, top + 10, 3, 0, Math.PI * 2);
  ctx.fill();

  // Arms + spinning rotors
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const spin = Math.abs(Math.sin(time * 40)) * 9 + 3;
  [o.x + 4, o.x + o.w - 4].forEach((rx) => {
    ctx.beginPath();
    ctx.moveTo(rx, top + 6);
    ctx.lineTo(rx, top);
    ctx.moveTo(rx - spin, top);
    ctx.lineTo(rx + spin, top);
    ctx.stroke();
  });
};

const drawObstacles = (ctx: CanvasRenderingContext2D, game: Game) => {
  for (const o of game.obstacles) {
    if (o.kind === 'drone' || o.kind === 'highDrone') {
      drawDrone(ctx, o, game.time);
    } else if (o.kind === 'double') {
      drawCrate(ctx, o.x, 28, o.h);
      drawCrate(ctx, o.x + 30, 28, o.h);
    } else {
      drawCrate(ctx, o.x, o.w, o.h);
    }
  }
};

type Point = [number, number];

const limb = (ctx: CanvasRenderingContext2D, from: Point, a1: number, l1: number, a2: number, l2: number) => {
  const mid: Point = [from[0] + Math.sin(a1) * l1, from[1] + Math.cos(a1) * l1];
  const end: Point = [mid[0] + Math.sin(a2) * l2, mid[1] + Math.cos(a2) * l2];
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(mid[0], mid[1]);
  ctx.lineTo(end[0], end[1]);
  ctx.stroke();
};

const drawStickFigure = (ctx: CanvasRenderingContext2D, game: Game) => {
  const feetY = GROUND - game.y;
  const x = PLAYER_X;
  const dead = game.status === 'over';
  const airborne = game.y > 0;
  const crouch = game.ducking && !airborne;
  const p = game.phase;

  ctx.save();
  ctx.strokeStyle = COLORS.ink;
  ctx.fillStyle = COLORS.ink;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (dead) {
    // Knocked back a little
    ctx.translate(x, feetY);
    ctx.rotate(-0.35);
    ctx.translate(-x, -feetY);
  }

  if (crouch) {
    const hip: Point = [x - 2, feetY - 14];
    const shoulder: Point = [x + 13, feetY - 24];
    ctx.beginPath();
    ctx.moveTo(hip[0], hip[1]);
    ctx.lineTo(shoulder[0], shoulder[1]);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 23, feetY - 27, 7, 0, Math.PI * 2);
    ctx.fill();
    const s = Math.sin(p);
    limb(ctx, hip, 1.0 + s * 0.4, 10, -0.4, 11);
    limb(ctx, hip, 1.0 - s * 0.4, 10, -0.4, 11);
    limb(ctx, shoulder, 1.9, 9, 1.4, 8);
    ctx.restore();
    return;
  }

  const hip: Point = [x, feetY - 27];
  const shoulder: Point = [x + 2, feetY - 44];

  // Torso + head
  ctx.beginPath();
  ctx.moveTo(hip[0], hip[1]);
  ctx.lineTo(shoulder[0] + 1, shoulder[1] - 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 4, feetY - 54, 8, 0, Math.PI * 2);
  ctx.fill();

  if (dead) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 4, feetY - 57);
    ctx.lineTo(x + 8, feetY - 53);
    ctx.moveTo(x + 8, feetY - 57);
    ctx.lineTo(x + 4, feetY - 53);
    ctx.stroke();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 4;
  }

  if (airborne) {
    // Tucked legs, arms up
    limb(ctx, hip, 0.9, 14, -0.5, 13);
    limb(ctx, hip, 0.2, 14, -0.9, 13);
    limb(ctx, shoulder, 2.6, 11, 2.9, 10);
    limb(ctx, shoulder, 3.6, 11, 3.2, 10);
  } else if (game.status === 'ready' || dead) {
    // Standing still
    limb(ctx, hip, 0.18, 14, 0.05, 13);
    limb(ctx, hip, -0.18, 14, -0.05, 13);
    limb(ctx, shoulder, 0.35, 11, 0.2, 10);
    limb(ctx, shoulder, -0.35, 11, -0.2, 10);
  } else {
    // Running cycle: legs and arms swing in opposite phase
    for (const side of [0, Math.PI]) {
      const swing = Math.sin(p + side);
      const thigh = swing * 0.75;
      const knee = Math.max(0, -Math.cos(p + side)) * 1.3;
      limb(ctx, hip, thigh, 14, thigh - knee, 13);

      const arm = -swing * 0.9;
      limb(ctx, shoulder, arm, 11, arm + 1.1, 10);
    }
  }

  ctx.restore();
};

/* ---------------- component ---------------- */

type Hud = { status: Status; score: number; best: number; level: number };
type Controls = {
  press: () => void;
  release: () => void;
  duck: (on: boolean) => void;
  togglePause: () => void;
  start: () => void;
};
const noop = () => {};

const StickRunnerView = () => {
  const screenRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game>(newGame(500, readBest()));
  const controlsRef = useRef<Controls>({ press: noop, release: noop, duck: noop, togglePause: noop, start: noop });
  const [hud, setHud] = useState<Hud>(() => ({ status: 'ready', score: 0, best: gameRef.current.best, level: 1 }));

  useEffect(() => {
    const screen = screenRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!screen || !canvas || !ctx) return;

    const game = gameRef.current;
    let scale = 1;
    let dpr = 1;
    let frame = 0;
    let last = performance.now();
    let lastHud = '';

    const syncHud = () => {
      const score = scoreOf(game);
      const next = { status: game.status, score, best: game.best, level: levelOf(score) };
      const key = `${next.status}|${next.score}|${next.best}`;
      if (key !== lastHud) {
        lastHud = key;
        setHud(next);
      }
    };

    const resize = () => {
      const rect = screen.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      scale = rect.height / WORLD_H;
      game.width = rect.width / scale;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };

    const start = () => {
      Object.assign(game, newGame(game.width, game.best), { status: 'running' as Status });
      last = performance.now();
      screen.focus({ preventScroll: true });
      syncHud();
    };

    const press = () => {
      if (game.status === 'ready' || game.status === 'over') {
        start();
        return;
      }
      if (game.status === 'paused') {
        game.status = 'running';
        last = performance.now();
        syncHud();
        return;
      }
      game.jumpHeld = true;
      if (game.y === 0) game.vy = JUMP_VELOCITY;
    };

    const release = () => {
      game.jumpHeld = false;
      // Variable jump: letting go early cuts the jump short.
      if (game.vy > SHORT_HOP_VELOCITY) game.vy = SHORT_HOP_VELOCITY;
    };

    const togglePause = () => {
      if (game.status === 'running') game.status = 'paused';
      else if (game.status === 'paused') {
        game.status = 'running';
        last = performance.now();
      }
      syncHud();
    };

    controlsRef.current = {
      press,
      release,
      duck: (on: boolean) => {
        game.ducking = on;
      },
      togglePause,
      start,
    };

    const loop = (now: number) => {
      // Clamp the frame time so a slow frame or a background tab never teleports the player.
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      if (game.status === 'running') {
        step(game, dt);
        syncHud();
      }

      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
      drawScenery(ctx, game);
      drawObstacles(ctx, game);
      drawStickFigure(ctx, game);

      frame = requestAnimationFrame(loop);
    };

    const isTyping = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.closest('button, a, input, textarea, select') !== null);

    const onKeyDown = (e: KeyboardEvent) => {
      const jumpKey = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
      if (jumpKey) {
        if (isTyping(e.target)) return;
        e.preventDefault();
        if (!e.repeat) press();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (game.status !== 'running') return;
        e.preventDefault();
        game.ducking = true;
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
      } else if (e.code === 'Enter' && !isTyping(e.target) && game.status !== 'running') {
        e.preventDefault();
        press();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') release();
      if (e.code === 'ArrowDown' || e.code === 'KeyS') game.ducking = false;
    };

    const onVisibility = () => {
      if (document.hidden && game.status === 'running') togglePause();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(screen);
    resize();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onVisibility);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onVisibility);
    };
  }, []);

  const controls = controlsRef;
  const { status } = hud;

  return (
    <GameLayout
      number="03"
      title="Stick Runner"
      description="Run, jump over crates and duck under drones. The pace picks up the longer you survive."
      tone="orange"
      stats={[
        { label: 'Score', value: hud.score },
        { label: 'Best', value: hud.best },
        { label: 'Level', value: hud.level },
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
        { keys: ['Space', '↑'], label: 'Jump (hold = higher)' },
        { keys: ['↓'], label: 'Duck / fall faster' },
        { keys: ['P'], label: 'Pause' },
        { keys: ['Tap'], label: 'Jump on mobile' },
      ]}
    >
      <div
        ref={screenRef}
        className="gm-screen gm-screen--wide"
        tabIndex={0}
        role="application"
        aria-label="Stick Runner. Press Space or tap to jump, arrow down to duck."
        onPointerDown={(e) => {
          if (e.target instanceof HTMLElement && e.target.closest('button')) return;
          e.preventDefault();
          controls.current.press();
        }}
        onPointerUp={() => controls.current.release()}
        onPointerCancel={() => controls.current.release()}
      >
        <canvas ref={canvasRef} />
        <div className="gm-hud" aria-hidden="true">
          <span>SCORE {hud.score}</span>
          <span>BEST {hud.best}</span>
        </div>

        {status === 'ready' && (
          <GameOverlay title="Ready to run?" text="Jump over crates, duck under drones.">
            <button type="button" className="btn btnPrimary" onClick={() => controls.current.start()}>
              Start
            </button>
          </GameOverlay>
        )}
        {status === 'paused' && (
          <GameOverlay title="Paused" text="Take a breath.">
            <button type="button" className="btn btnPrimary" onClick={() => controls.current.togglePause()}>
              Resume
            </button>
          </GameOverlay>
        )}
        {status === 'over' && (
          <GameOverlay
            title={`Game over · ${hud.score}`}
            text={hud.score > 0 && hud.score >= hud.best ? 'New personal best!' : `Best: ${hud.best}`}
          >
            <button type="button" className="btn btnPrimary" onClick={() => controls.current.start()}>
              Play again
            </button>
          </GameOverlay>
        )}
      </div>

      <div className="gm-touch gm-touch--runner">
        <button
          type="button"
          className="gm-touchBtn"
          onPointerDown={(e) => {
            e.preventDefault();
            controls.current.duck(true);
          }}
          onPointerUp={() => controls.current.duck(false)}
          onPointerCancel={() => controls.current.duck(false)}
          onPointerLeave={() => controls.current.duck(false)}
        >
          <i className="fas fa-arrow-down" aria-hidden="true" /> Duck
        </button>
        <button
          type="button"
          className="gm-touchBtn"
          onPointerDown={(e) => {
            e.preventDefault();
            controls.current.press();
          }}
          onPointerUp={() => controls.current.release()}
          onPointerCancel={() => controls.current.release()}
        >
          <i className="fas fa-arrow-up" aria-hidden="true" /> Jump
        </button>
      </div>
    </GameLayout>
  );
};

export default StickRunnerView;
