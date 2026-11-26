import { useCallback, useEffect, useState } from 'react';
import { CopyButton, ToolLayout } from './shared';
import StateCombobox from './StateCombobox';
import {
  CEP_RANGES,
  formatCep,
  formatCnpj,
  formatCpf,
  generateCep,
  generateCnpj,
  generateCpf,
  isValidCnpj,
  isValidCpf,
  onlyDigits,
} from './brDocs';

type Kind = 'cpf' | 'cnpj' | 'cep';
type Result = { digits: string; uf?: string };

const KINDS: { id: Kind; label: string; full: string; mask: string }[] = [
  { id: 'cpf', label: 'CPF', full: 'Individual taxpayer ID', mask: '000.000.000-00' },
  { id: 'cnpj', label: 'CNPJ', full: 'Company taxpayer ID', mask: '00.000.000/0000-00' },
  { id: 'cep', label: 'CEP', full: 'Postal code', mask: '00000-000' },
];

const STATES = CEP_RANGES.map(({ uf, name }) => ({ uf, name }));

// Generated without punctuation; formatting is applied when displaying.
const generate = (kind: Kind, uf: string): Result => {
  if (kind === 'cpf') return { digits: generateCpf(false) };
  if (kind === 'cnpj') return { digits: generateCnpj(false) };
  const cep = generateCep(uf, false);
  return { digits: cep.value, uf: cep.uf };
};

const format = (kind: Kind, digits: string) =>
  kind === 'cpf' ? formatCpf(digits) : kind === 'cnpj' ? formatCnpj(digits) : formatCep(digits);

const validate = (input: string) => {
  const digits = onlyDigits(input);
  if (!digits) return null;
  if (digits.length === 11) return { label: 'CPF', valid: isValidCpf(digits) };
  if (digits.length === 14) return { label: 'CNPJ', valid: isValidCnpj(digits) };
  return { label: digits.length < 11 ? 'Too short' : 'Wrong length', valid: false };
};

const DocumentsView = () => {
  const [kind, setKind] = useState<Kind>('cnpj');
  const [formatted, setFormatted] = useState(true);
  const [uf, setUf] = useState('');
  const [result, setResult] = useState<Result>({ digits: '' });
  const [generation, setGeneration] = useState(0);
  const [check, setCheck] = useState('');

  const regenerate = useCallback(() => {
    setResult(generate(kind, uf));
    setGeneration((g) => g + 1);
  }, [kind, uf]);

  // New value whenever the type or state changes (formatting is display-only).
  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const meta = KINDS.find((k) => k.id === kind)!;
  const shown = result.digits ? (formatted ? format(kind, result.digits) : result.digits) : '';
  const stateName = STATES.find((s) => s.uf === result.uf)?.name;
  const validation = validate(check);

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

          {kind === 'cep' && <StateCombobox label="State" options={STATES} value={uf} onChange={setUf} />}

          <label className="tl-switch">
            <input type="checkbox" checked={formatted} onChange={(e) => setFormatted(e.target.checked)} />
            <span className="tl-switchTrack" aria-hidden="true" />
            <span>With punctuation <small>{meta.mask}</small></span>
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
            <p
              id="doc-check-result"
              className={`tl-help ${validation ? (validation.valid ? 'isOk' : 'isError') : ''}`}
              aria-live="polite"
            >
              {!validation
                ? 'Checks the two verification digits (mod 11).'
                : validation.valid
                  ? `Valid ${validation.label} ✓`
                  : validation.label === 'CPF' || validation.label === 'CNPJ'
                    ? `Invalid ${validation.label} — check digits don't match`
                    : `${validation.label} — a CPF has 11 digits, a CNPJ has 14`}
            </p>
          </div>
        </>
      }
      output={
        <div className="doc-card">
          <div className="doc-cardHead">
            <span className="doc-kind">
              <i className={kind === 'cep' ? 'fas fa-map-marker-alt' : kind === 'cnpj' ? 'fas fa-building' : 'fas fa-user'} aria-hidden="true" />
              {meta.label}
            </span>
            <span className="doc-sub">{kind === 'cep' && stateName ? `${stateName} · ${result.uf}` : meta.full}</span>
          </div>

          <output className="doc-value" key={generation} aria-live="polite">
            {shown}
          </output>

          <p className="doc-badge">
            <i className="fas fa-check-circle" aria-hidden="true" />
            {kind === 'cep' ? 'Inside the state’s postal range' : 'Valid check digits'}
          </p>

          <div className="doc-actions">
            <button type="button" className="btn btnPrimary btnLg" onClick={regenerate}>
              <i className="fas fa-sync-alt" aria-hidden="true" /> Generate new
            </button>
            <CopyButton text={shown} label="Copy" className="btn btnSecondary btnLg" />
          </div>
        </div>
      }
      note="For testing only. Numbers are random and mathematically valid, but they are not linked to real people or companies; generated CEPs follow each state's range and may not match an actual street."
    />
  );
};

export default DocumentsView;
