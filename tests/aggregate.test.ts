import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAggregate, csvRows } from '../src/lib/aggregate';

test('CSV handles quoted commas and newlines', () => {
  assert.deepEqual(csvRows('"a,b","c\nd"\n'), [['a,b','c\nd']]);
});
test('aggregate uses explicit venue and session scope only', () => {
  const header = ['キャスト', ...Array.from({length:31}, (_, i) => '12/' + (i + 1))];
  const rows = [header,['イベント','','',''],['いちご1,2部','本店','すぱ','台湾'],['かな','本店','','すぱ']];
  const result = parseAggregate(rows, '2026-12', { 'いちご':'Ichigo', 'かな':'Kana' }, 'https://example.com/sheet');
  assert.deepEqual(result.map(r => [r.performer,r.date,r.venue,r.sessions]), [
    ['Ichigo','2026-12-01','rokusan',[1,2]],['Ichigo','2026-12-02','spark',[1,2]],['Kana','2026-12-01','rokusan',[]],['Kana','2026-12-03','spark',[]]
  ]);
});
test('rejects mismatched month and ignores unknown names', () => {
  assert.throws(() => parseAggregate([['キャスト','1/1']], '2026-12', {}, 'https://example.com'));
  assert.equal(parseAggregate([['キャスト', ...Array.from({length:31}, (_, i) => '12/' + (i + 1))],['unknown','本店']], '2026-12', {}, 'https://example.com').length, 0);
});

test('accepts trailing blank sheet columns and ignores ambiguous cells', () => {
  const header = ['キャスト', ...Array.from({length:31}, (_, i) => '12/' + (i + 1)), ''];
  const result = parseAggregate([header, ['かな','台湾','本店','すぱ']], '2026-12', {'かな':'Kana'}, 'https://example.com');
  assert.deepEqual(result.map(r => [r.date, r.venue, r.sessions]), [
    ['2026-12-02','rokusan',[]], ['2026-12-03','spark',[]]
  ]);
});
