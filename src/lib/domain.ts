export const venues = ['rokusan', 'spark'] as const;
export type Venue = typeof venues[number];
export type Schedule = { venue: Venue; performer: string; date: string; sessions: number[]; source: string; kind?: 'event' | 'shift' | 'aggregate'; reviewedAt?: string; publishedAt?: string; fetchedAt?: string };
export type Profile = { id: string; name: string; image: string; url: string; fields: Record<string, string> };
export type Plan = { id: string; name: string; price: number; detail: string; selectable: boolean };
export type Seat = { id: string; x: number; y: number; floor: number; planId: string };
export type VenueData = {
  updatedAt: string; profiles: Profile[]; plans: Plan[];
  calendar: Record<string, 'booking' | 'closed'>; events: { date: string; title: string }[];
};
export type Snapshot = { venues: Partial<Record<Venue, VenueData>>; schedules: Schedule[]; errors: Partial<Record<Venue | 'aggregate', string>>; aggregate?: {sheetId: string; source: string; post?: string; publishedAt?: string; fetchedAt: string; month: string} };

export function japanDate(date: Date): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function monthDays(month: string): string[] {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Invalid month');
  const [year, m] = month.split('-').map(Number);
  const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => month + '-' + String(i + 1).padStart(2, '0'));
}
export function nextMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(year, m, 1));
  return d.toISOString().slice(0, 7);
}
export function estimate(price: number, guests: number, extra: number): number {
  if (![price, guests, extra].every(Number.isSafeInteger) || price < 0 || extra < 0 || guests < 1 || guests > 100) throw new Error('Invalid estimate');
  return (price + extra) * guests;
}
export function seatView(seat: {x: number; y: number; floor: number}, stage: {x: number; y: number}) {
  const dx = seat.x - stage.x, dy = seat.y - stage.y;
  return { distance: Math.hypot(dx, dy), angle: Math.atan2(dx, dy) * 180 / Math.PI, floor: seat.floor };
}
export function mergeVenue<T>(previous: T | null, next: T | null): T | null { return next ?? previous; }
export function validateSchedule(value: unknown): Schedule {
  if (!value || typeof value !== 'object') throw new Error('Invalid schedule');
  const s = value as Schedule;
  if (!venues.includes(s.venue) || typeof s.performer !== 'string' || !s.performer.trim() ||
    typeof s.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date) ||
    !monthDays(s.date.slice(0, 7)).includes(s.date) || !Array.isArray(s.sessions) ||
    !s.sessions.length || !s.sessions.every(n => [1, 2, 3].includes(n)) ||
    typeof s.source !== 'string' || !/^https:\/\/[^\s/]+/i.test(s.source)) throw new Error('Invalid schedule');
  return { venue: s.venue, performer: s.performer.trim(), date: s.date, sessions: [...new Set(s.sessions)].sort(), source: s.source };
}

export function calendarCells(month: string): (string | null)[] {
  const days = monthDays(month);
  const offset = new Date(days[0] + 'T00:00:00Z').getUTCDay();
  const cells: (string | null)[] = [...Array(offset).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  return cells;
}
export function schedulesFor(rows: Schedule[], venue: Venue, performer: string): Schedule[] {
  return rows.filter(r => r.venue === venue && r.performer.toLocaleLowerCase() === performer.toLocaleLowerCase());
}

export function combineSchedules(announced: Schedule[], reviewed: Schedule[]): Schedule[] {
  const combined = new Map<string, Schedule>();
  for (const row of [...announced, ...reviewed]) {
    combined.set([row.venue, row.performer.toLocaleLowerCase(), row.date].join('|'), row);
  }
  return [...combined.values()];
}
export function formatJapanTimestamp(iso: string): string {
  const local = new Date(new Date(iso).getTime() + 9 * 3600000).toISOString();
  return Number(local.slice(5,7)) + '/' + Number(local.slice(8,10)) + ' ' + local.slice(11,16);
}
