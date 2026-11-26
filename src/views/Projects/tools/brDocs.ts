/* ------------------------------------------------------------------
   Brazilian test data: CPF, CNPJ (with real check digits) and CEP.
   For testing only — numbers are random and not tied to real people.
   ------------------------------------------------------------------ */

const randomInt = (max: number) => {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
};

const randomDigits = (count: number) => Array.from({ length: count }, () => randomInt(10));

/** Mod 11 check digit used by both CPF and CNPJ. */
const checkDigit = (digits: number[], weights: number[]) => {
  const sum = digits.reduce((acc, d, i) => acc + d * weights[i], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
};

const allSame = (digits: number[]) => digits.every((d) => d === digits[0]);

export const onlyDigits = (value: string) => value.replace(/\D/g, '');

/* ---------------- CPF ---------------- */

const cpfDigits = (base: number[]) => {
  const d1 = checkDigit(base, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = checkDigit([...base, d1], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return [...base, d1, d2];
};

export const formatCpf = (digits: string) => digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');

export const generateCpf = (formatted: boolean) => {
  let base = randomDigits(9);
  while (allSame(base)) base = randomDigits(9);
  const value = cpfDigits(base).join('');
  return formatted ? formatCpf(value) : value;
};

export const isValidCpf = (input: string) => {
  const digits = onlyDigits(input).split('').map(Number);
  if (digits.length !== 11 || allSame(digits)) return false;
  return cpfDigits(digits.slice(0, 9)).join('') === digits.join('');
};

/* ---------------- CNPJ ---------------- */

const CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

const cnpjDigits = (base: number[]) => {
  const d1 = checkDigit(base, CNPJ_W1);
  const d2 = checkDigit([...base, d1], CNPJ_W2);
  return [...base, d1, d2];
};

export const formatCnpj = (digits: string) =>
  digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');

export const generateCnpj = (formatted: boolean) => {
  let root = randomDigits(8);
  while (allSame(root)) root = randomDigits(8);
  // "0001" = headquarters branch, like most real CNPJs
  const value = cnpjDigits([...root, 0, 0, 0, 1]).join('');
  return formatted ? formatCnpj(value) : value;
};

export const isValidCnpj = (input: string) => {
  const digits = onlyDigits(input).split('').map(Number);
  if (digits.length !== 14 || allSame(digits)) return false;
  return cnpjDigits(digits.slice(0, 12)).join('') === digits.join('');
};

/* ---------------- CEP ---------------- */

// First five digits ("prefix") ranges per state, from the Correios postal code map.
export const CEP_RANGES: { uf: string; name: string; ranges: [number, number][] }[] = [
  { uf: 'SP', name: 'São Paulo', ranges: [[1000, 19999]] },
  { uf: 'RJ', name: 'Rio de Janeiro', ranges: [[20000, 28999]] },
  { uf: 'ES', name: 'Espírito Santo', ranges: [[29000, 29999]] },
  { uf: 'MG', name: 'Minas Gerais', ranges: [[30000, 39999]] },
  { uf: 'BA', name: 'Bahia', ranges: [[40000, 48999]] },
  { uf: 'SE', name: 'Sergipe', ranges: [[49000, 49999]] },
  { uf: 'PE', name: 'Pernambuco', ranges: [[50000, 56999]] },
  { uf: 'AL', name: 'Alagoas', ranges: [[57000, 57999]] },
  { uf: 'PB', name: 'Paraíba', ranges: [[58000, 58999]] },
  { uf: 'RN', name: 'Rio Grande do Norte', ranges: [[59000, 59999]] },
  { uf: 'CE', name: 'Ceará', ranges: [[60000, 63999]] },
  { uf: 'PI', name: 'Piauí', ranges: [[64000, 64999]] },
  { uf: 'MA', name: 'Maranhão', ranges: [[65000, 65999]] },
  { uf: 'PA', name: 'Pará', ranges: [[66000, 68899]] },
  { uf: 'AP', name: 'Amapá', ranges: [[68900, 68999]] },
  { uf: 'AM', name: 'Amazonas', ranges: [[69000, 69299], [69400, 69899]] },
  { uf: 'RR', name: 'Roraima', ranges: [[69300, 69399]] },
  { uf: 'AC', name: 'Acre', ranges: [[69900, 69999]] },
  { uf: 'DF', name: 'Distrito Federal', ranges: [[70000, 72799], [73000, 73699]] },
  { uf: 'GO', name: 'Goiás', ranges: [[72800, 72999], [73700, 76799]] },
  { uf: 'TO', name: 'Tocantins', ranges: [[77000, 77999]] },
  { uf: 'MT', name: 'Mato Grosso', ranges: [[78000, 78899]] },
  { uf: 'RO', name: 'Rondônia', ranges: [[76800, 76999]] },
  { uf: 'MS', name: 'Mato Grosso do Sul', ranges: [[79000, 79999]] },
  { uf: 'PR', name: 'Paraná', ranges: [[80000, 87999]] },
  { uf: 'SC', name: 'Santa Catarina', ranges: [[88000, 89999]] },
  { uf: 'RS', name: 'Rio Grande do Sul', ranges: [[90000, 99999]] },
];

export const formatCep = (digits: string) => digits.replace(/^(\d{5})(\d{3})$/, '$1-$2');

/** Random CEP inside the state's range. `uf` = "" picks any state. */
export const generateCep = (uf: string, formatted: boolean) => {
  const state = CEP_RANGES.find((s) => s.uf === uf) ?? CEP_RANGES[randomInt(CEP_RANGES.length)];
  const [min, max] = state.ranges[randomInt(state.ranges.length)];
  const prefix = min + randomInt(max - min + 1);
  const suffix = randomInt(1000);
  const value = `${String(prefix).padStart(5, '0')}${String(suffix).padStart(3, '0')}`;
  return { value: formatted ? formatCep(value) : value, uf: state.uf };
};
