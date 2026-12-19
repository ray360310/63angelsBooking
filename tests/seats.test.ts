import test from 'node:test';
import assert from 'node:assert/strict';
import { layouts } from '../src/lib/seats';

test('seat maps have unique selectable seats inside their image bounds', () => {
  assert.deepEqual(Object.keys(layouts).sort(), ['rokusan', 'spark']);
  for (const layout of Object.values(layouts)) {
    assert.ok(layout.seats.length > 10);
    assert.equal(new Set(layout.seats.map(s => s.id)).size, layout.seats.length);
    for (const seat of layout.seats) {
      assert.ok(seat.x >= 0 && seat.x <= layout.width);
      assert.ok(seat.y >= 0 && seat.y <= layout.height);
    }
  }
});
test('Rokusan seat categories follow the official booking map', () => {
  const seats = layouts.rokusan.seats;
  assert.equal(seats.find(s => s.id === 'S1')?.planIndex, 4);
  assert.equal(seats.find(s => s.id === 'S4')?.planIndex, 5);
  assert.equal(seats.find(s => s.id === 'H1-1')?.planIndex, 1);
  assert.equal(seats.find(s => s.id === 'P4')?.planIndex, 3);
});
