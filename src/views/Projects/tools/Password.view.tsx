import { useCallback, useEffect, useState } from 'react';
import { CopyButton, ToolLayout } from './shared';

type SetId = 'lower' | 'upper' | 'digits' | 'symbols';

const SETS: { id: SetId; label: string; sample: string; chars: string }[] = [
  { id: 'lower', label: 'Lowercase', sample: 'abc', chars: 'abcdefghijklmnopqrstuvwxyz' },
  { id: 'upper', label: 'Uppercase', sample: 'ABC', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 'digits', label: 'Numbers', sample: '123', chars: '0123456789' },
  { id: 'symbols', label: 'Symbols', sample: '!@#', chars: '!@#$%^&*()-_=+[]{};:,.?/' },
];

const AMBIGUOUS = /[Il1O0o]/g;
const MIN_LENGTH = 8;
const MAX_LENGTH = 64;

/** Uniform random integer in [0, max) — rejection sampling avoids modulo bias. */
const secureInt = (max: number) => {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
};

const shuffle = <T,>(items: T[]) => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = secureInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};

const buildPools = (enabled: SetId[], noAmbiguous: boolean) =>
  SETS.filter((s) => enabled.includes(s.id)).map((s) => (noAmbiguous ? s.chars.replace(AMBIGUOUS, '') : s.chars));

const generatePassword = (length: number, enabled: SetId[], noAmbiguous: boolean) => {
  const pools = buildPools(enabled, noAmbiguous);
  if (!pools.length) return '';
  const all = pools.join('');
  // One character from every selected group, the rest from the combined pool.
  const chars = pools.map((pool) => pool[secureInt(pool.length)]);
  while (chars.length < length) chars.push(all[secureInt(all.length)]);
  return shuffle(chars).join('');
};

const strengthOf = (length: number, poolSize: number) => {
  const bits = poolSize ? Math.round(length * Math.log2(poolSize)) : 0;
  if (bits < 50) return { bits, label: 'Weak', level: 1 };
  if (bits < 75) return { bits, label: 'Fair', level: 2 };
  if (bits < 110) return { bits, label: 'Strong', level: 3 };
  return { bits, label: 'Very strong', level: 4 };
};

const PasswordView = () => {
  const [length, setLength] = useState(20);
  const [enabled, setEnabled] = useState<SetId[]>(['lower', 'upper', 'digits', 'symbols']);
  const [noAmbiguous, setNoAmbiguous] = useState(true);
  const [password, setPassword] = useState('');
  const [revealed, setRevealed] = useState(true);

  const regenerate = useCallback(
    () => setPassword(generatePassword(length, enabled, noAmbiguous)),
    [length, enabled, noAmbiguous]
  );

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const toggleSet = (id: SetId) =>
    setEnabled((current) => {
      if (current.includes(id)) return current.length > 1 ? current.filter((s) => s !== id) : current; // keep at least one
      return [...current, id];
    });

  const poolSize = buildPools(enabled, noAmbiguous).join('').length;
  const strength = strengthOf(length, poolSize);

  return (
    <ToolLayout
      title="Password Generator"
      description="Random passwords made with your browser's cryptographic generator. Pick the length and characters, copy and you're done."
      tone="orange"
      controls={
        <>
          <div className="tl-field">
            <div className="tl-labelRow">
              <label htmlFor="pw-length" className="tl-label">Length</label>
              <output htmlFor="pw-length" className="tl-value">{length}</output>
            </div>
            <input
              id="pw-length"
              className="tl-range"
              type="range"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
            <div className="tl-rangeScale" aria-hidden="true"><span>{MIN_LENGTH}</span><span>{MAX_LENGTH}</span></div>
          </div>

          <fieldset className="tl-field tl-fieldset">
            <legend className="tl-label">Characters</legend>
            <div className="tl-checks">
              {SETS.map((s) => {
                const on = enabled.includes(s.id);
                return (
                  <label key={s.id} className={`tl-check ${on ? 'isOn' : ''}`}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleSet(s.id)}
                      disabled={on && enabled.length === 1}
                    />
                    <span className="tl-checkSample" aria-hidden="true">{s.sample}</span>
                    <span>{s.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="tl-switch">
            <input type="checkbox" checked={noAmbiguous} onChange={(e) => setNoAmbiguous(e.target.checked)} />
            <span className="tl-switchTrack" aria-hidden="true" />
            <span>Avoid look-alikes <small>I l 1 O 0 o</small></span>
          </label>
        </>
      }
      output={
        <>
          <div className="tl-password">
            <code className={revealed ? '' : 'isHidden'} aria-label={revealed ? undefined : 'Hidden password'}>
              {revealed ? password : '•'.repeat(Math.min(password.length, 32))}
            </code>
            <button
              type="button"
              className="tl-iconBtn"
              onClick={() => setRevealed((r) => !r)}
              aria-label={revealed ? 'Hide password' : 'Show password'}
              aria-pressed={!revealed}
            >
              <i className={revealed ? 'fas fa-eye-slash' : 'fas fa-eye'} aria-hidden="true" />
            </button>
          </div>

          <div className="tl-strength" data-level={strength.level}>
            <div className="tl-strengthBars" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => <i key={n} className={n <= strength.level ? 'isOn' : ''} />)}
            </div>
            <p>
              <strong>{strength.label}</strong> · about {strength.bits} bits of entropy
            </p>
          </div>

          <div className="tl-actions">
            <CopyButton text={password} label="Copy password" className="btn btnPrimary" />
            <button type="button" className="btn btnSecondary" onClick={regenerate}>
              <i className="fas fa-sync-alt" aria-hidden="true" /> New password
            </button>
          </div>
        </>
      }
      note="Passwords are created on your device with the Web Crypto API and never leave this page."
    />
  );
};

export default PasswordView;
