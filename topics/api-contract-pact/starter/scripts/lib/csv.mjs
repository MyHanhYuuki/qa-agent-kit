// CSV reader of test-cases.csv (RFC 4180: quotes, doubled quotes, commas and line breaks inside quotes).
import fs from 'node:fs';

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  const s = text.replace(/\r\n/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ''));
}

/** { header, rows } with rows as objects; a row longer than the header keeps the extra cells under __extra. */
export function readCsv(file) {
  const all = parseCsv(fs.readFileSync(file, 'utf8'));
  if (!all.length) return { header: [], rows: [] };
  const [header, ...data] = all;
  return { header, rows: data.map((r) => ({ ...Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])), ...(r.length > header.length ? { __extra: r.slice(header.length) } : {}) })) };
}

export const split = (cell) => String(cell ?? '').split(';').map((x) => x.trim()).filter((x) => x && x !== '-');
