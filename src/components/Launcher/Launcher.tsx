import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { games, tools, type CatalogItem } from '../../data/catalog';

export type LauncherKind = 'projects' | 'games';

const CONTENT: Record<LauncherKind, { title: string; subtitle: string; groups: { label: string; items: CatalogItem[] }[]; more: { to: string; label: string } }> = {
  games: {
    title: 'Arcade',
    subtitle: 'Pick a game — all of them work with keyboard or touch.',
    groups: [{ label: 'Games', items: games }],
    more: { to: '/#games', label: 'See the arcade on the home page' },
  },
  projects: {
    title: 'Projects & tools',
    subtitle: 'Free tools that run right in your browser.',
    groups: [{ label: 'Live tools', items: tools }],
    more: { to: '/#projects', label: 'See all projects, including past work' },
  },
};

const CLOSE_MS = 200;

type LauncherProps = {
  kind: LauncherKind | null;
  onClose: () => void;
};

/** Picker for games/projects: a full-screen sheet on mobile, a centered popup on desktop. */
const Launcher = ({ kind, onClose }: LauncherProps) => {
  // Keep the last kind rendered while the closing animation plays.
  const [shown, setShown] = useState<LauncherKind | null>(kind);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (kind) {
      setShown(kind);
      setClosing(false);
      return;
    }
    if (!shown) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setShown(null);
      setClosing(false);
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [kind, shown]);

  // Focus management, Escape to close, focus trap and scroll lock while open.
  // Runs once the panel is actually rendered (`shown` set).
  useEffect(() => {
    if (!kind || shown !== kind) return;
    const panel = panelRef.current;
    if (!panel) return;

    returnFocus.current = document.activeElement as HTMLElement | null;
    const focusables = () =>
      [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);
    focusables()[1]?.focus({ preventScroll: true }); // first item (index 0 is the close button)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab') {
        const items = focusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [kind, shown, onClose]);

  if (!shown) return null;
  const content = CONTENT[shown];

  return (
    <div className={`ln-root ${closing ? 'isClosing' : ''}`}>
      <div className="ln-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className="ln-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ln-title"
        aria-describedby="ln-subtitle"
      >
        <div className="ln-grabber" aria-hidden="true" />
        <header className="ln-head">
          <div>
            <h2 id="ln-title" className="ln-title">{content.title}</h2>
            <p id="ln-subtitle" className="ln-subtitle">{content.subtitle}</p>
          </div>
          <button type="button" className="ln-close" onClick={onClose} aria-label="Close">
            <i className="fas fa-times" aria-hidden="true" />
          </button>
        </header>

        <div className="ln-body">
          {content.groups.map((group) => (
            <section key={group.label} aria-label={group.label}>
              <ul className="ln-list">
                {group.items.map((item, i) => (
                  <li key={item.to} style={{ animationDelay: `${60 + i * 45}ms` }} className="ln-listItem">
                    <Link to={item.to} className={`ln-item ln-item--${item.tone}`} onClick={onClose}>
                      <span className="ln-icon"><i className={item.icon} aria-hidden="true" /></span>
                      <span className="ln-text">
                        <strong>{item.name}</strong>
                        <span>{item.short}</span>
                      </span>
                      <i className="fas fa-chevron-right ln-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <Link to={content.more.to} className="ln-more" onClick={onClose}>
          {content.more.label} <i className="fas fa-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default Launcher;
