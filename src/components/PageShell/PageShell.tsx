import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type PageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  tone?: 'lime' | 'violet' | 'orange';
  back?: { to: string; label: string };
  children: ReactNode;
};

/** Full-page layout for the standalone sections (projects, games, tools). */
const PageShell = ({ eyebrow, title, description, tone = 'violet', back, children }: PageShellProps) => (
  <main className={`gm-page gm--${tone}`}>
    <div className="container">
      {back && (
        <Link to={back.to} className="gm-back">
          <i className="fas fa-arrow-left" aria-hidden="true" /> {back.label}
        </Link>
      )}

      <header className="gm-head">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="sectionTitle">{title}</h1>
        <p className="sectionSubtitle">{description}</p>
      </header>

      {children}
    </div>
  </main>
);

export default PageShell;
