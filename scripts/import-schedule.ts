import { readFile, writeFile, rename } from 'node:fs/promises';
import { validateSchedule, type Schedule } from '../src/lib/domain';

const input = process.argv[2];
if (!input) throw new Error('Usage: npm run import:schedule -- reviewed.json');
const rows: unknown = JSON.parse(await readFile(input, 'utf8'));
if (!Array.isArray(rows)) throw new Error('Expected an array of reviewed schedules');
const incoming = rows.map(validateSchedule);
const path = 'data/schedules.json';
let existing: Schedule[] = [];
try { existing = JSON.parse(await readFile(path, 'utf8')); }
catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
const merged = new Map<string, Schedule>();
for (const row of [...existing, ...incoming]) merged.set([row.venue, row.performer, row.date].join('|'), row);
await writeFile(path + '.tmp', JSON.stringify([...merged.values()], null, 2) + '\n');
await rename(path + '.tmp', path);
console.log('Imported', incoming.length, 'reviewed rows');
