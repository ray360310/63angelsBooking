import { load } from 'cheerio';
import type { Venue, Profile, Plan } from './domain';

import { sites } from './sites';
export { sites } from './sites';
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
export function parseProfiles(v: Venue, html: string): Profile[] {
  const $ = load(html), found = new Map<string, Profile>();
  $('a[href*="/talent/"]').each((_, el) => {
    const a = $(el), href = a.attr('href'), img = a.find('img').first();
    if (!href || !img.length) return;
    const url = new URL(href, sites[v].base);
    if (url.origin !== sites[v].base || !/^\/talent\/[^/]+\/$/.test(url.pathname)) return;
    const id = url.pathname.split('/')[2];
    const name = clean(v === 'spark' ? a.find('.talent_name').text() || img.attr('alt') || '' : a.parent().find('span').first().clone().find('small').remove().end().text() || decodeURIComponent(id));
    const image = img.attr('src') || '';
    if (name && image && /^https:\/\//.test(image)) found.set(id, { id, name, image, url: url.href, fields: {} });
  });
  return [...found.values()];
}
export function parseCalendar(html: string, month: string): Record<string, 'booking' | 'closed'> {
  const $ = load(html), result: Record<string, 'booking' | 'closed'> = {};
  $('table.calendar').each((_, table) => {
    const t = $(table);
    const header = t.prevAll('.cal-month-header,h2').first().text().match(/(\d{4})年\s*(\d{1,2})月/);
    const tableMonth = header ? header[1] + '-' + header[2].padStart(2, '0') : month;
    if (tableMonth !== month) return;
    t.find('td').each((_, cell) => {
      const c = $(cell), date = c.find('[data-date]').attr('data-date');
      if (date && date.startsWith(month + '-')) result[date] = 'booking';
      else if (c.text().includes('休')) {
        const day = c.find('span').first().text().trim();
        if (/^\d{1,2}$/.test(day)) result[month + '-' + day.padStart(2, '0')] = 'closed';
      }
    });
  });
  return result;
}
export function parsePlans(v: Venue, html: string): Plan[] {
  const $ = load(html), plans: Plan[] = [];
  $(v === 'spark' ? '.price_item' : '.card').each((_, el) => {
    const c = $(el);
    const name = clean(c.find(v === 'spark' ? '.plan_name' : 'h3').first().text());
    const priceText = clean(c.find(v === 'spark' ? '.plan_price' : '.content').first().text());
    const match = priceText.match(/(?:¥|￥)?\s*([\d,]+)円|[¥￥]\s*([\d,]+)/);
    if (!name || !match) return;
    const price = Number((match[1] || match[2]).replace(/,/g, ''));
    const detail = clean(v === 'spark' ? c.find('.plan_info').text() : c.find('.card-body').text());
    plans.push({ id: v + '-' + plans.length, name, price, detail,
      selectable: v === 'rokusan' ? /座席指定可/.test(c.text()) : !/自由席|女子会/.test(name) });
  });
  return plans;
}
export function parseProfileFields(html: string): Record<string, string> {
  const $ = load(html), fields: Record<string, string> = {};
  $('table tr').each((_, row) => {
    const cells = $(row).find('td,th');
    if (cells.length === 2) {
      const key = clean(cells.eq(0).text()), value = clean(cells.eq(1).text());
      if (key && value && key.length < 20) fields[key] = value;
    }
  });
  if (!Object.keys(fields).length) {
    const description = $('meta[property="og:description"]').attr('content');
    if (description) {
      for (const match of description.matchAll(/(?:^|[／。])\s*(出身|趣味|特技|誕生日|身長)[：:]([^／。]+)/g)) {
        fields[match[1]] = clean(match[2]);
      }
      if (!Object.keys(fields).length) fields['介紹'] = clean(description);
    }
  }
  return fields;
}
export function parseEvents(v: Venue, html: string): { date: string; title: string }[] {
  const $ = load(html), result: {date: string; title: string}[] = [];
  if (v === 'rokusan') {
    $('.event-item').each((_, el) => {
      const date = $(el).find('[data-date]').attr('data-date');
      const title = clean($(el).find('.event-item-name').text());
      if (date && title) result.push({ date, title });
    });
  } else {
    $('#events [data-ss-date]').each((_, el) => {
      const date = $(el).attr('data-ss-date') || '';
      const label = $(el).closest('li').find('span').first().clone();
      label.find('small').remove();
      const title = clean(label.text());
      if (date && title) result.push({ date, title });
    });
  }
  return result;
}


export function parseSparkAnnouncements(html: string, calendar: Record<string, 'booking' | 'closed'>, month: string): import('./domain').Schedule[] {
  const $ = load(html);
  if (!$('.ig_item .ig_caption').length) throw new Error('Announcement markup changed');
  const results: import('./domain').Schedule[] = [];
  const [year, currentMonth] = month.split('-').map(Number);
  $('.ig_item').each((_, el) => {
    const item = $(el), caption = item.find('.ig_caption').text();
    const dateMatch = caption.match(/^(\d{1,2})\/(\d{1,2})/);
    const title = caption.match(/『([^』]+)』/)?.[1] || '';
    const name = title.match(/\b([A-Z][A-Z0-9-]{1,})\s+(?:BIRTHDAY|[0-9]+(?:st|nd|rd|th)|ANNIVERSARY)/i)?.[1];
    const explicit = caption.match(/※[^\n]*(?:イベント|スパーク)[^\n]*(?:開催|出演)[^\n]*/)?.[0] || '';
    const sessions = [...explicit.matchAll(/([123])部/g)].map(m => Number(m[1]));
    const source = item.attr('href') || '';
    if (!dateMatch || !name || !sessions.length || !/^https:\/\/www\.instagram\.com\/p\//.test(source)) return;
    const m = Number(dateMatch[1]), d = Number(dateMatch[2]);
    const y = m < currentMonth ? year + 1 : year;
    const date = y + '-' + String(m).padStart(2,'0') + '-' + String(d).padStart(2,'0');
    if (calendar[date] !== 'booking') return;
    results.push({ venue:'spark', performer:name.toUpperCase(), date, sessions:[...new Set(sessions)].sort(), source, kind:'event' });
  });
  return results;
}
