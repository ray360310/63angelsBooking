import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { japanDate, nextMonth, venues, type Snapshot, type VenueData } from '../src/lib/domain';
import { sites, parseProfiles, parseCalendar, parsePlans, parseProfileFields, parseEvents, parseSparkAnnouncements } from '../src/lib/sources';

const run = promisify(execFile);
async function download(url: string): Promise<string> {
  const { stdout } = await run('curl', ['--fail', '--location', '--silent', '--show-error', '--max-time', '30', '--user-agent', '63AngelsPublicIndexer/1.0', url], { maxBuffer: 15_000_000 });
  return stdout;
}
import { syncAggregate } from './sync-aggregate';

const path = 'data/snapshot.json';
let snapshot: Snapshot;
try { snapshot = JSON.parse(await readFile(path, 'utf8')); }
catch { snapshot = { venues: {}, schedules: [], errors: {} }; }
const month = japanDate(new Date()).slice(0, 7);
let successes = 0;
for (const venue of venues) {
  try {
    const site = sites[venue];
    const [list, system, booking] = await Promise.all([
      download(site.base + '/talent/'), download(site.system), download(site.booking)
    ]);
    const profiles = parseProfiles(venue, list);
    const plans = parsePlans(venue, system);
    const calendar = { ...parseCalendar(booking, month), ...parseCalendar(booking, nextMonth(month)) };
    if (profiles.length < 5 || plans.length < 2 || !Object.keys(calendar).length) throw new Error('Source structure changed or source unavailable');
    const previous = snapshot.venues[venue];
    // Limit concurrency and retain previously fetched fields when a profile fails.
    let cursor = 0;
    await Promise.all(Array.from({ length: 3 }, async () => {
      while (cursor < profiles.length) {
        const profile = profiles[cursor++];
        const old = previous?.profiles.find(p => p.id === profile.id);
        try { profile.fields = parseProfileFields(await download(profile.url)); }
        catch { profile.fields = old?.fields ?? {}; }
        await new Promise(resolve => setTimeout(resolve, 180));
      }
    }));
    const data: VenueData = { updatedAt: new Date().toISOString(), profiles, plans, calendar, events: parseEvents(venue, booking) };
    snapshot.venues[venue] = data;
    if (venue === 'spark') {
      try {
        const announced = parseSparkAnnouncements(await download(site.base + '/'), calendar, month);
        snapshot.schedules = [...snapshot.schedules.filter(r => r.venue !== venue || r.kind !== 'event'), ...announced];
      } catch {
        console.warn('Spark event announcements unavailable; retaining previous announcements');
      }
    }
    delete snapshot.errors[venue];
    successes++;
    console.log(venue, profiles.length, 'profiles', plans.length, 'plans', Object.keys(calendar).length, 'dates');
  } catch (error) {
    snapshot.errors[venue] = '更新失敗，保留上次成功資料';
    console.error(venue, error instanceof Error ? error.message : error);
  }
}
await syncAggregate(snapshot, month);
await writeFile(path + '.tmp', JSON.stringify(snapshot, null, 2) + '\n');
await rename(path + '.tmp', path);
if (!successes) process.exitCode = 1;
