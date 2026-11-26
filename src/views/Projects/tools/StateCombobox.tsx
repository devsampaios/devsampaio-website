import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export type StateOption = { uf: string; name: string };

type StateComboboxProps = {
  label: string;
  options: StateOption[];
  value: string; // "" = any state
  onChange: (uf: string) => void;
};

const ANY: StateOption = { uf: '', name: 'Any state' };

// "são paulo" matches "sao paulo", "SP" matches "sp"
const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Select-like dropdown with a search box to filter the list (accessible combobox pattern). */
const StateCombobox = ({ label, options, value, onChange }: StateComboboxProps) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);

  const all = useMemo(() => [ANY, ...options], [options]);
  const selected = all.find((o) => o.uf === value) ?? ANY;

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return all;
    return options.filter((o) => normalize(o.uf).startsWith(q) || normalize(o.name).includes(q));
  }, [query, all, options]);

  const openList = () => {
    setQuery('');
    setHighlight(Math.max(0, all.findIndex((o) => o.uf === value)));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const choose = (option: StateOption) => {
    onChange(option.uf);
    close();
  };

  // Focus the search box when opening; close on outside click.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Keep the highlighted option visible while navigating with the keyboard.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${highlight}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [highlight, open]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[highlight]) choose(filtered[highlight]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-opt-${index}`;

  return (
    <div className={`cb ${open ? 'isOpen' : ''}`} ref={rootRef}>
      <span className="tl-label" id={`${id}-label`}>{label}</span>

      <button
        ref={triggerRef}
        type="button"
        className="cb-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? close() : openList())}
      >
        <span className={`cb-uf ${selected.uf ? '' : 'isAny'}`}>{selected.uf || 'BR'}</span>
        <span className="cb-value" id={`${id}-value`}>{selected.name}</span>
        <i className="fas fa-chevron-down cb-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="cb-popover">
          <div className="cb-search">
            <i className="fas fa-search" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={filtered[highlight] ? optionId(highlight) : undefined}
              aria-label="Search states"
              placeholder="Search by name or UF…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlight(0);
              }}
              onKeyDown={onKeyDown}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <ul className="cb-list" role="listbox" id={listId} ref={listRef} aria-labelledby={`${id}-label`}>
            {filtered.length === 0 && <li className="cb-empty">No state matches “{query}”</li>}
            {filtered.map((option, index) => {
              const isSelected = option.uf === value;
              return (
                <li
                  key={option.uf || 'any'}
                  id={optionId(index)}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  className={`cb-option ${index === highlight ? 'isHighlighted' : ''} ${isSelected ? 'isSelected' : ''}`}
                  onPointerMove={() => setHighlight(index)}
                  onClick={() => choose(option)}
                >
                  <span className={`cb-uf ${option.uf ? '' : 'isAny'}`}>{option.uf || 'BR'}</span>
                  <span className="cb-name">{option.name}</span>
                  {isSelected && <i className="fas fa-check cb-check" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default StateCombobox;
