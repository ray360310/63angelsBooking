import test from 'node:test';
import assert from 'node:assert/strict';
import { japanDate, monthDays, estimate, seatView, mergeVenue, validateSchedule } from '../src/lib/domain';

test('Japan dates and next month handle year boundaries', () => {
  assert.equal(japanDate(new Date('2026-12-31T16:00:00Z')), '2027-01-01');
  assert.equal(monthDays('2027-02')[27], '2027-02-28');
  assert.equal(monthDays('2027-01').length, 31);
});
test('estimate multiplies price and extras by guests', () => {
  assert.equal(estimate(9000, 2, 1500), 21000);
  assert.throws(() => estimate(9000, 0, 0));
});
test('seat view reports distance and direction relative to stage', () => {
  assert.deepEqual(seatView({ x: 0, y: 5, floor: 1 }, { x: 0, y: 0 }), { distance: 5, angle: 0, floor: 1 });
});
test('failed refresh retains previous venue data', () => {
  assert.deepEqual(mergeVenue({ profiles: ['old'], updatedAt: 'yesterday' }, null), { profiles: ['old'], updatedAt: 'yesterday' });
});
test('schedule import rejects impossible dates and missing provenance', () => {
  assert.throws(() => validateSchedule({ venue: 'rokusan', performer: 'A', date: '2027-02-31', sessions: [1], source: 'https://example.com' }));
  assert.throws(() => validateSchedule({ venue: 'rokusan', performer: 'A', date: '2027-02-01', sessions: [1], source: '' }));
});

test('valid schedule normalizes sessions and preserves provenance', () => {
  assert.deepEqual(validateSchedule({ venue: 'spark', performer: ' SALLY ', date: '2027-01-03', sessions: [2, 1, 2], source: 'https://example.com/post' }),
    { venue: 'spark', performer: 'SALLY', date: '2027-01-03', sessions: [1, 2], source: 'https://example.com/post' });
});

import { calendarCells, schedulesFor } from '../src/lib/domain';
test('calendar starts on Sunday and pads its last week', () => {
  const cells = calendarCells('2027-01');
  assert.equal(cells[0], null);
  assert.equal(cells[5], '2027-01-01');
  assert.equal(cells.length % 7, 0);
});
test('schedule filter requires matching venue and performer', () => {
  const rows = [{ venue: 'spark' as const, performer: 'SALLY', date: '2027-01-03', sessions: [1], source: 'https://example.com' }];
  assert.equal(schedulesFor(rows, 'rokusan', 'SALLY').length, 0);
  assert.equal(schedulesFor(rows, 'spark', 'sally').length, 1);
});

import { combineSchedules } from '../src/lib/domain';
test('reviewed schedules override announcements for the same performer and day', () => {
  const event = { venue: 'spark' as const, performer: 'HANI', date: '2027-01-17', sessions: [1,2,3], source: 'https://example.com/event', kind: 'event' as const };
  const review = { ...event, performer: 'hani', sessions: [2], source: 'https://example.com/update', kind: 'shift' as const };
  assert.deepEqual(combineSchedules([event], [review]), [review]);
});

import { formatJapanTimestamp } from '../src/lib/domain';
test('timestamp formatting is identical across locales', () => {
  assert.equal(formatJapanTimestamp('2026-12-19T06:33:00Z'), '12/19 15:33');
});
