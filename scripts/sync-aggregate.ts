import { load } from 'cheerio';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { csvRows, parseAggregate } from '../src/lib/aggregate';
import { sheetAliases } from '../src/lib/aggregate-names';
import { nextMonth, type Snapshot, type Schedule } from '../src/lib/domain';

const run = promisify(execFile);
async function get(url: string) {
  return (await run('curl', ['--fail','--location','--silent','--show-error','--max-time','30','-A','Mozilla/5.0',url], {maxBuffer: 15_000_000})).stdout;
}
const account = 'azarashipuni2';
const initialSheet = '1M_PbG2oZ2K1lJhSpQU0rE4Z0g6Qpk7uHH2zLniCCl5U';
export function discoverSheet(html: string): {id: string; post: string; publishedAt: string} | undefined {
  const $ = load(html);
  const candidates: {id: string; post: string; publishedAt: string}[] = [];
  $('.timeline-item').each((_, el) => {
    const item = $(el);
    if (item.attr('data-username')?.toLowerCase() !== account || !/\d{1,2}月シフトまとめ/.test(item.find('.tweet-content').first().text())) return;
    const status = item.find('a.tweet-link').first().attr('href')?.match(/\/status\/(\d+)/)?.[1];
    const href = item.find('a[href*="docs.google.com/spreadsheets/d/"]').first().attr('href');
    const id = href?.match(/https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/)?.[1];
    if (!status || !id) return;
    const ms = Number((BigInt(status) >> 22n) + 1288834974657n);
    candidates.push({id, post: 'https://x.com/' + account + '/status/' + status, publishedAt: new Date(ms).toISOString()});
  });
  return candidates.sort((a,b) => b.publishedAt.localeCompare(a.publishedAt))[0];
}

export async function syncAggregate(snapshot: Snapshot, month: string) {
  let found: ReturnType<typeof discoverSheet>;
  try { found = discoverSheet(await get('https://www.xitter.cf/' + account)); }
  catch { console.warn('Public X index unavailable'); }
  const previous = snapshot.aggregate;
  const id = found?.id || previous?.sheetId || initialSheet;
  const source = 'https://docs.google.com/spreadsheets/d/' + id + '/edit';
  const names: Record<string,string> = {};
  const profiles = Object.values(snapshot.venues).flatMap(v => v?.profiles || []);
  for (const [alias, profileId] of Object.entries(sheetAliases)) {
    const profile = profiles.find(p => p.id === profileId);
    if (profile) names[alias] = profile.name;
  }
  let updated = 0;
  for (const target of [month, nextMonth(month)]) {
    try {
      const url = 'https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:csv&sheet=' + target.replace('-', '.');
      const rows = csvRows(await get(url));
      const schedules: Schedule[] = parseAggregate(rows, target, names, source);
      if (schedules.length < 10) throw new Error('Too few matched rows');
      const fetchedAt = new Date().toISOString();
      for (const r of schedules) { r.fetchedAt = fetchedAt; r.publishedAt = found?.publishedAt || previous?.publishedAt; }
      snapshot.schedules = [...snapshot.schedules.filter(r => !(r.kind === 'aggregate' && r.date.startsWith(target))), ...schedules];
      snapshot.aggregate = {sheetId:id, source, post:found?.post || previous?.post, publishedAt:found?.publishedAt || previous?.publishedAt, fetchedAt, month:target};
      updated++;
      console.log('Aggregate', target, schedules.length);
    } catch (error) { console.warn('Aggregate unavailable for', target, error instanceof Error ? error.message : error); }
  }
  if (!updated) snapshot.errors.aggregate = '主班表更新失敗，保留上次資料';
  else delete snapshot.errors.aggregate;
}
