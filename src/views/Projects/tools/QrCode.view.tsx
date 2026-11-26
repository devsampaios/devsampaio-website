import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode, { type QRCodeErrorCorrectionLevel } from 'qrcode';
import { CopyButton, ToolLayout } from './shared';

const SIZES = [256, 512, 1024];
const LEVELS: { id: QRCodeErrorCorrectionLevel; label: string; hint: string }[] = [
  { id: 'L', label: 'L', hint: '7%' },
  { id: 'M', label: 'M', hint: '15%' },
  { id: 'Q', label: 'Q', hint: '25%' },
  { id: 'H', label: 'H', hint: '30%' },
];

/** Accepts "example.com" as well as full URLs; returns null when it isn't a usable http(s) URL. */
const normalizeUrl = (raw: string): string | null => {
  const value = raw.trim();
  if (!value) return null;
  const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withProtocol);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null;
    return url.toString();
  } catch {
    return null;
  }
};

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const download = (href: string, filename: string) => {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

const QrCodeView = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [input, setInput] = useState('https://github.com/devsampaios');
  const [fg, setFg] = useState('#2A2740');
  const [bg, setBg] = useState('#FFFFFF');
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<QRCodeErrorCorrectionLevel>('M');

  const url = useMemo(() => normalizeUrl(input), [input]);
  const lowContrast = contrast(fg, bg) < 3;
  const options = useMemo(
    () => ({ errorCorrectionLevel: level, margin: 2, color: { dark: fg, light: bg } }),
    [level, fg, bg]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !url) return;
    QRCode.toCanvas(canvas, url, { ...options, width: 560 }).catch(() => {
      /* invalid input is already reported in the UI */
    });
  }, [url, options]);

  const downloadPng = async () => {
    if (!url) return;
    download(await QRCode.toDataURL(url, { ...options, width: size }), 'qrcode.png');
  };

  const downloadSvg = async () => {
    if (!url) return;
    const svg = await QRCode.toString(url, { ...options, type: 'svg', width: size });
    const href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    download(href, 'qrcode.svg');
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  const showError = input.trim() !== '' && !url;

  return (
    <ToolLayout
      title="QR Code Generator"
      description="Type or paste a link and the QR code updates as you type. Download it as PNG for chats and slides, or SVG for print."
      tone="violet"
      controls={
        <>
          <div className="tl-field">
            <label htmlFor="qr-url" className="tl-label">Link</label>
            <input
              id="qr-url"
              className={`tl-input ${showError ? 'isInvalid' : ''}`}
              type="url"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              placeholder="example.com/page"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-invalid={showError}
              aria-describedby="qr-url-help"
            />
            <p id="qr-url-help" className={`tl-help ${showError ? 'isError' : ''}`}>
              {showError ? 'That doesn’t look like a valid link — try something like example.com.' : url ? `Encodes: ${url}` : 'Paste any http or https link.'}
            </p>
          </div>

          <div className="tl-row">
            <div className="tl-field">
              <label htmlFor="qr-fg" className="tl-label">Color</label>
              <div className="tl-color">
                <input id="qr-fg" type="color" value={fg} onChange={(e) => setFg(e.target.value.toUpperCase())} />
                <span>{fg}</span>
              </div>
            </div>
            <div className="tl-field">
              <label htmlFor="qr-bg" className="tl-label">Background</label>
              <div className="tl-color">
                <input id="qr-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value.toUpperCase())} />
                <span>{bg}</span>
              </div>
            </div>
          </div>
          {lowContrast && (
            <p className="tl-help isError">Low contrast between the colors — some phones may not read this code.</p>
          )}

          <div className="tl-field">
            <span className="tl-label" id="qr-size">Download size</span>
            <div className="gm-segment" role="group" aria-labelledby="qr-size">
              {SIZES.map((s) => (
                <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}>
                  {s}px
                </button>
              ))}
            </div>
          </div>

          <div className="tl-field">
            <span className="tl-label" id="qr-level">Error correction</span>
            <div className="gm-segment tl-segment4" role="group" aria-labelledby="qr-level">
              {LEVELS.map((l) => (
                <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => setLevel(l.id)} title={`Recovers ~${l.hint} of damage`}>
                  {l.label} <small>{l.hint}</small>
                </button>
              ))}
            </div>
            <p className="tl-help">Higher levels survive scratches or a logo on top, but make the code denser.</p>
          </div>
        </>
      }
      output={
        <>
          <div className="tl-qrFrame" style={{ background: bg }}>
            {url ? (
              <canvas ref={canvasRef} className="tl-qrCanvas" role="img" aria-label={`QR code for ${url}`} />
            ) : (
              <div className="tl-empty">
                <i className="fas fa-qrcode" aria-hidden="true" />
                <span>Your QR code will appear here</span>
              </div>
            )}
          </div>
          <div className="tl-actions">
            <button type="button" className="btn btnPrimary" onClick={downloadPng} disabled={!url}>
              <i className="fas fa-download" aria-hidden="true" /> PNG
            </button>
            <button type="button" className="btn btnSecondary" onClick={downloadSvg} disabled={!url}>
              <i className="fas fa-download" aria-hidden="true" /> SVG
            </button>
            <CopyButton text={url ?? ''} label="Copy link" />
          </div>
        </>
      }
      note="The QR code is generated entirely in your browser — the link is never sent to a server."
    />
  );
};

export default QrCodeView;
