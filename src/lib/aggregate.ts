import { monthDays, type Schedule, type Venue } from './domain';

export function csvRows(input: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', quoted = false;
  const text = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && c === ',') { row.push(cell); cell = ''; }
    else if (!quoted && (c === '\n' || c === '\r')) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (quoted) throw new Error('Unclosed CSV quote');
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export function parseAggregate(rows: string[][], month: string, names: Record<string, string>, source: string): Schedule[] {
  const days = monthDays(month);
  const m = Number(month.slice(5));
  if (rows[0]?.[0] !== 'キャスト' || rows[0]?.slice(days.length + 1).some(Boolean) ||
    !days.every((_, i) => rows[0][i + 1] === m + '/' + (i + 1))) throw new Error('Invalid sheet month');
  const results: Schedule[] = [];
  for (const row of rows.slice(1)) {
    const label = (row[0] || '').trim().normalize('NFKC');
    const match = label.match(/([123](?:[、,・.\/][123])*)部$/);
    const alias = label.replace(/([123](?:[、,・.\/][123])*)部$/, '').trim();
    const performer = names[alias];
    if (!performer) continue;
    const sessions = match ? [...new Set(match[1].match(/[123]/g)!.map(Number))].sort() : [];
    for (let i = 0; i < days.length; i++) {
      const cell = (row[i + 1] || '').trim();
      const venue: Venue | undefined = cell === '本店' ? 'rokusan' : cell === 'すぱ' ? 'spark' : undefined;
      if (venue) results.push({ venue, performer, date: days[i], sessions, source, kind: 'aggregate' });
    }
  }
  return results;
}
