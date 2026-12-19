import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProfiles, parseCalendar, parsePlans } from '../src/lib/sources';

test('Rokus an profile links preserve official image and name', () => {
  const html = '<li><a href="https://rokusanangel.jp/talent/ichigo/"><img src="https://rokusanangel.jp/a.jpg"></a><span><small>Leader</small>Ichigo</span></li>';
  assert.equal(parseProfiles('rokusan', html)[0].name, 'Ichigo');
});
test('Spark profiles only include own venue links', () => {
  const html = '<a class="talent_link" href="/talent/sally/"><img src="https://cdn.sanity.io/a.jpg"><span class="talent_name">SALLY</span></a><a href="https://rokusanangel.jp/talent/a/">A</a>';
  assert.equal(parseProfiles('spark', html).length, 1);
});
test('calendar distinguishes closed dates and booking buttons', () => {
  const html = '<table class="calendar"><tr><td><span>1</span><b>休</b></td><td><button class="book" data-date="2027-01-02">予約</button></td></tr></table>';
  assert.deepEqual(parseCalendar(html, '2027-01'), { '2027-01-01': 'closed', '2027-01-02': 'booking' });
});
test('Spark prices retain plan names and yen amounts', () => {
  const html = '<li class="price_item"><p class="plan_name">前方</p><p class="plan_price">SP席 ¥11,000（税込）<span>2ドリンク</span></p></li>';
  assert.equal(parsePlans('spark', html)[0].price, 11000);
});

import { parseEvents } from '../src/lib/sources';
import { parseProfileFields } from '../src/lib/sources';
test('Spark profile descriptions expose structured public fields', () => {
  const html = '<meta property="og:description" content="SALLYは出演タレントです。出身：神奈川県／趣味：読書／特技：歌。プロフィールをご覧ください。">';
  assert.deepEqual(parseProfileFields(html), { '出身': '神奈川県', '趣味': '読書', '特技': '歌' });
});
test('Spark event title excludes its date', () => {
  const html = '<div id="events"><ul><li><span><small><span data-ss-date="2027-01-06">1月6日</span></small><br>Birthday</span><button>予約</button></li></ul></div>';
  assert.deepEqual(parseEvents('spark', html), [{ date: '2027-01-06', title: 'Birthday' }]);
});

import { parseSparkAnnouncements } from '../src/lib/sources';
test('official event captions yield only explicitly announced sessions in the calendar', () => {
  const html = '<a class="ig_item" href="https://www.instagram.com/p/example/"><span class="ig_caption">1/17(日) 『HANI 1st ANNIVERSARY』 ※本イベントは、1部2部3部で開催いたします</span></a>';
  const rows = parseSparkAnnouncements(html, {'2027-01-17':'booking'}, '2026-12');
  assert.equal(rows[0].performer, 'HANI');
  assert.deepEqual(rows[0].sessions, [1,2,3]);
  assert.equal(rows[0].date, '2027-01-17');
  assert.equal(rows[0].kind, 'event');
});
test('unpublished event dates do not become shifts', () => {
  const html = '<a class="ig_item" href="https://www.instagram.com/p/example/"><span class="ig_caption">1/17(日) 『HANI 1st ANNIVERSARY』 ※本イベントは、1部2部3部で開催いたします</span></a>';
  assert.deepEqual(parseSparkAnnouncements(html, {}, '2026-12'), []);
});
test('changed announcement markup signals a failed refresh', () => {
  assert.throws(() => parseSparkAnnouncements('<main>Source changed</main>', {}, '2026-12'));
});
