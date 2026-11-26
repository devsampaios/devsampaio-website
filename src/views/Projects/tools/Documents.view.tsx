import { useCallback, useEffect, useState } from 'react';
import { CopyButton, ToolLayout } from './shared';
import {
  CEP_RANGES,
  generateCep,
  generateCnpj,
  generateCpf,
  isValidCnpj,
  isValidCpf,
  onlyDigits,
} from './brDocs';

type Kind = 'cpf' | 'cnpj' | 'cep';
type Item = { value: string; tag?: string };

const KINDS: { id: Kind; label: string }[] = [
  { id: 'cpf', label: 'CPF' },
  { id: 'cnpj', label: 'CNPJ' },
  { id: 'cep', label: 'CEP' },
];

// Every batch has the same size; "Generate" makes a fresh one.
const COUNT = 5;

const generate = (kind: Kind, count: number, formatted: boolean, uf: string): Item[] =>
  Array.from({ length: count }, () => {
    if (kind === 'cpf') return { value: generateCpf(formatted) };
    if (kind === 'cnpj') return { value: generateCnpj(formatted) };
    const cep = generateCep(uf, formatted);
    return { value: cep.value, tag: cep.uf };
  });

const validate = (input: string) => {
  const digits = onlyDigits(input);
  if (!digits) return null;
  if (digits.length === 11) return { label: 'CPF', valid: isValidCpf(digits) };
  if (digits.length === 14) return { label: 'CNPJ', valid: isValidCnpj(digits) };
  return { label: digits.length < 11 ? 'Too short' : 'Wrong length', valid: false };
};

const DocumentsView = () => {
  const [kind, setKind] = useState<Kind>('cpf');
  const [formatted, setFormatted] = useState(true);
  const [uf, setUf] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [check, setCheck] = useState('');

  const regenerate = useCallback(() => setItems(generate(kind, COUNT, formatted, uf)), [kind, formatted, uf]);

  // New batch whenever a setting changes
  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const result = validate(check);
  const allText = items.map((i) => i.value).join('\n');
  const kindLabel = KINDS.find((k) => k.id === kind)?.label;

  return (
    <ToolLayout
      title="CPF, CNPJ & CEP Generator"
      description="Random Brazilian documents with valid check digits and CEPs inside each state's postal range — ready to paste into forms and test databases."
      tone="lime"
      controls={
        <>
          <div className="tl-field">
            <span className="tl-label" id="doc-kind">Type</span>
            <div className="gm-segment" role="group" aria-labelledby="doc-kind">
              {KINDS.map((k) => (
                <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          {kind === 'cep' && (
            <div className="tl-field">
              <label htmlFor="doc-uf" className="tl-label">State</label>
              <select id="doc-uf" className="tl-input" value={uf} onChange={(e) => setUf(e.target.value)}>
                <option value="">Any state</option>
                {CEP_RANGES.map((s) => (
                  <option key={s.uf} value={s.uf}>{s.uf} — {s.name}</option>
                ))}
              </select>
            </div>
          )}

          <label className="tl-switch">
            <input type="checkbox" checked={formatted} onChange={(e) => setFormatted(e.target.checked)} />
            <span className="tl-switchTrack" aria-hidden="true" />
            <span>With punctuation <small>{kind === 'cep' ? '00000-000' : kind === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00'}</small></span>
          </label>

          <div className="tl-divider" />

          <div className="tl-field">
            <label htmlFor="doc-check" className="tl-label">Validate a CPF or CNPJ</label>
            <input
              id="doc-check"
              className="tl-input"
              inputMode="numeric"
              placeholder="Paste a number to check"
              value={check}
              onChange={(e) => setCheck(e.target.value)}
              aria-describedby="doc-check-result"
            />
            <p id="doc-check-result" className={`tl-help ${result ? (result.valid ? 'isOk' : 'isError') : ''}`} aria-live="polite">
              {!result
                ? 'Checks the two verification digits (mod 11).'
                : result.valid
                  ? `Valid ${result.label} ✓`
                  : result.label === 'CPF' || result.label === 'CNPJ'
                    ? `Invalid ${result.label} — check digits don't match`
                    : `${result.label} — a CPF has 11 digits, a CNPJ has 14`}
            </p>
          </div>
        </>
      }
      output={
        <>
          <div className="tl-outputHead">
            <strong>{COUNT} × {kindLabel}</strong>
            <div className="tl-actions">
              <button type="button" className="btn btnPrimary" onClick={regenerate}>
                <i className="fas fa-sync-alt" aria-hidden="true" /> Generate
              </button>
              <CopyButton text={allText} label="Copy all" />
            </div>
          </div>
          <ul className="tl-list" aria-live="polite">
            {items.map((item, i) => (
              <li key={`${item.value}-${i}`} className="tl-listItem">
                <code>{item.value}</code>
                {item.tag && <span className="tl-tag">{item.tag}</span>}
                <CopyButton text={item.value} label="Copy" compact className="tl-iconBtn" />
              </li>
            ))}
          </ul>
        </>
      }
      note="For testing only. Numbers are random and mathematically valid, but they are not linked to real people or companies; generated CEPs follow each state's range and may not match an actual street."
    />
  );
};

export default DocumentsView;
