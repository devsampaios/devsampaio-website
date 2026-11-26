import { useEffect, useRef, useState, type ReactNode } from 'react';
import PageShell from '../../../components/PageShell/PageShell';

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers/contexts without the async clipboard API
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
};

type CopyButtonProps = {
  text: string;
  label?: string;
  className?: string;
  compact?: boolean;
};

/** Copies `text` and shows a short "Copied" confirmation. */
export const CopyButton = ({ text, label = 'Copy', className = 'btn btnSecondary', compact = false }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    if (!text) return;
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      className={`${className} ${copied ? 'isCopied' : ''}`}
      onClick={onClick}
      disabled={!text}
      aria-label={compact ? `${label}: ${text}` : undefined}
    >
      <i className={copied ? 'fas fa-check' : 'far fa-copy'} aria-hidden="true" />
      {!compact && (copied ? 'Copied!' : label)}
      <span className="srOnly" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</span>
    </button>
  );
};

type ToolLayoutProps = {
  title: string;
  description: string;
  tone: 'lime' | 'violet' | 'orange';
  controls: ReactNode;
  output: ReactNode;
  note?: ReactNode;
};

/** Two-panel layout used by every tool: settings on one side, the result on the other. */
export const ToolLayout = ({ title, description, tone, controls, output, note }: ToolLayoutProps) => (
  <PageShell eyebrow="TOOLS" title={title} description={description} tone={tone} back={{ to: '/#projects', label: 'All projects' }}>
    <div className="tl-layout">
      <section className="tl-panel" aria-label="Settings">
        {controls}
      </section>
      <section className="tl-output" aria-label="Result">
        {output}
      </section>
    </div>
    {note && <p className="tl-note">{note}</p>}
  </PageShell>
);
