import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export type GameTone = 'lime' | 'violet' | 'orange';

export type GameStat = { label: string; value: ReactNode };
export type GameControl = { keys: string[]; label: string };

const ALL_GAMES = [
  { href: '/games/snake', name: 'Snake', tone: 'lime' as const },
  { href: '/games/tictactoe', name: 'Tic Tac Toe', tone: 'violet' as const },
  { href: '/games/runner', name: 'Stick Runner', tone: 'orange' as const },
];

type GameLayoutProps = {
  number: string;
  title: string;
  description: string;
  tone: GameTone;
  stats: GameStat[];
  controls: GameControl[];
  actions?: ReactNode;
  children: ReactNode;
};

/** Shared page shell for the arcade games: header, play area and a side panel. */
const GameLayout = ({ number, title, description, tone, stats, controls, actions, children }: GameLayoutProps) => {
  const others = ALL_GAMES.filter((game) => game.name !== title);

  return (
    <main className={`gm-page gm--${tone}`}>
      <div className="container">
        <Link to="/#games" className="gm-back">
          <i className="fas fa-arrow-left" aria-hidden="true" /> All games
        </Link>

        <header className="gm-head">
          <p className="eyebrow">ARCADE / {number}</p>
          <h1 className="sectionTitle">{title}</h1>
          <p className="sectionSubtitle">{description}</p>
        </header>

        <div className="gm-layout">
          <section className="gm-stage" aria-label={`${title} game`}>
            {children}
          </section>

          <aside className="gm-side">
            <div className="gm-stats">
              {stats.map((stat) => (
                <div key={stat.label} className="gm-stat">
                  <span className="gm-statLabel">{stat.label}</span>
                  <span className="gm-statValue">{stat.value}</span>
                </div>
              ))}
            </div>

            {actions && <div className="gm-actions">{actions}</div>}

            <div className="gm-card">
              <h2 className="gm-cardTitle">How to play</h2>
              <ul className="gm-controls">
                {controls.map((control) => (
                  <li key={control.label}>
                    <span className="gm-keys">
                      {control.keys.map((key) => (
                        <kbd key={key}>{key}</kbd>
                      ))}
                    </span>
                    <span>{control.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <nav className="gm-card" aria-label="More games">
              <h2 className="gm-cardTitle">More games</h2>
              <div className="gm-more">
                {others.map((game) => (
                  <Link key={game.href} to={game.href} className={`gm-moreLink gm-moreLink--${game.tone}`}>
                    {game.name}
                    <span aria-hidden="true">▶</span>
                  </Link>
                ))}
              </div>
            </nav>
          </aside>
        </div>
      </div>
    </main>
  );
};

type GameOverlayProps = {
  title: string;
  text?: ReactNode;
  children?: ReactNode;
};

export const GameOverlay = ({ title, text, children }: GameOverlayProps) => (
  <div className="gm-overlay">
    <div className="gm-overlayCard">
      <strong className="gm-overlayTitle">{title}</strong>
      {text && <p className="gm-overlayText">{text}</p>}
      {children && <div className="gm-overlayActions">{children}</div>}
    </div>
  </div>
);

export default GameLayout;
