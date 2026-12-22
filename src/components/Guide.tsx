'use client';
import { useEffect, useRef, useState } from 'react';
import { calendarCells, combineSchedules, estimate, formatJapanTimestamp, japanDate, nextMonth, schedulesFor, venues, type Profile, type Schedule, type Snapshot, type Venue } from '../lib/domain';
import { sites } from '../lib/sites';
import { layouts, type MapSeat } from '../lib/seats';
import { Icon, type IconName } from './Icon';
import { StageArt } from './StageArt';
import { SeatExplorer } from './SeatExplorer';

type Tab = 'calendar' | 'people' | 'seats' | 'booking';
type Filter = Venue | 'all';
const tabs: {id: Tab; label: string; icon: IconName}[] = [
  {id:'calendar',label:'行程總覽',icon:'calendar'}, {id:'people',label:'表演者',icon:'people'},
  {id:'seats',label:'座位與票價',icon:'seat'}, {id:'booking',label:'模擬預約',icon:'ticket'}
];
const weekdays = ['日','一','二','三','四','五','六'];
const yen = (n: number) => '¥' + n.toLocaleString('en-US');
const shortDate = (date: string) => Number(date.slice(5,7)) + '/' + Number(date.slice(8,10));
const monthLabel = (month: string) => month.slice(0,4) + ' 年 ' + Number(month.slice(5,7)) + ' 月';
const venueLabel = (v: Venue) => v === 'rokusan' ? 'ROKUSAN ANGEL' : 'SUPER SPARK';
function VenueBadge({venue}: {venue: Venue}) {
  return <span className={'venue-badge ' + venue}><i/>{venueLabel(venue)}</span>;
}
function VenueFilter({value, onChange, all = true}: {value: Filter; onChange: (v: Filter) => void; all?: boolean}) {
  return <div className="segmented" aria-label="店家篩選">
    {(['all', ...venues] as const).filter(v => all || v !== 'all').map(v =>
      <button key={v} className={value === v ? 'active' : ''} aria-pressed={value === v} onClick={() => onChange(v)}>
        {v === 'all' ? '全部店家' : venueLabel(v)}
      </button>)}
  </div>;
}
function External({href, children, className = 'text-link'}: {href: string; children: React.ReactNode; className?: string}) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}<Icon name="external" size={15}/></a>;
}
function ProfileCard({profile, venue, onClick}: {profile: Profile; venue: Venue; onClick: () => void}) {
  return <button className="profile-card" onClick={onClick}>
    <div className="profile-image"><img src={profile.image} alt={profile.name} loading="lazy" width="300" height="450"/></div>
    <div className="profile-caption"><VenueBadge venue={venue}/><strong>{profile.name}</strong><span>查看介紹 <Icon name="arrow" size={15}/></span></div>
  </button>;
}
function ProfileDialog({profile, venue, schedules, today, onClose}: {profile: Profile; venue: Venue; schedules: Schedule[]; today: string; onClose: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(today.slice(0,7));
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  const rows = schedulesFor(schedules, venue, profile.name).sort((a,b) => a.date.localeCompare(b.date));
  const visible = rows.filter(r => r.date.startsWith(month));
  return <dialog ref={ref} className="profile-dialog" onClose={onClose} onClick={e => {if (e.target === e.currentTarget) onClose();}}>
    <button className="close-button" aria-label="關閉" onClick={onClose}><Icon name="close"/></button>
    <div className="dialog-content">
      <img src={profile.image} alt={profile.name} width="300" height="450"/>
      <div><VenueBadge venue={venue}/><h2>{profile.name}</h2>
        <dl className="profile-fields">{Object.entries(profile.fields).filter(([key]) => key !== '名前').map(([key,val]) =>
          <div key={key}><dt>{{'誕生日':'生日','出身':'出身地','身長':'身高','趣味':'興趣','特技':'專長'}[key] || key}</dt><dd>{val}</dd></div>)}</dl>
        <h3>個人班表</h3>
        <div className="month-toggle"><button className={month === today.slice(0,7) ? 'active' : ''} onClick={() => setMonth(today.slice(0,7))}>本月</button><button className={month === nextMonth(today.slice(0,7)) ? 'active' : ''} onClick={() => setMonth(nextMonth(today.slice(0,7)))}>下月</button></div>
        <div className="mini-calendar">
          {weekdays.map(d => <span key={d}>{d}</span>)}
          {calendarCells(month).map((date,i) => <span key={date || 'blank'+i} className={visible.some(r => r.date === date) ? 'marked' : ''}>{date ? Number(date.slice(-2)) : ''}</span>)}
        </div>
        {visible.length ? visible.map(r => <p key={r.date}>{r.date} · {r.sessions.length ? '第 ' + r.sessions.join('、') + ' 場' : '場次未公布'} · {r.kind === 'event' ? '活動公告' : r.kind === 'aggregate' ? '第三方彙整' : '出勤'} <External href={r.source}>來源</External></p>) : <p className="muted">此月份尚無已收錄的班表。</p>}
        <External href={profile.url}>官方個人頁</External>
      </div>
    </div>
  </dialog>;
}

export default function Guide({snapshot, schedules}: {snapshot: Snapshot; schedules: Schedule[]}) {
  const allSchedules = combineSchedules(snapshot.schedules, schedules);
  const initialDate = japanDate(new Date(snapshot.venues.rokusan?.updatedAt || '2026-12-19T00:00:00Z'));
  const [today, setToday] = useState(initialDate);
  const [now, setNow] = useState(() => new Date(snapshot.venues.rokusan?.updatedAt || '2026-12-19T00:00:00Z').getTime());
  const [tab, setTab] = useState<Tab>('calendar');
  const [monthOffset, setMonthOffset] = useState(1);
  const month = monthOffset === 0 ? today.slice(0,7) : nextMonth(today.slice(0,7));
  const [selectedDate, setSelectedDate] = useState(() => {
    const next = nextMonth(initialDate.slice(0,7));
    return Object.values(snapshot.venues).flatMap(v => v?.events || []).filter(e => e.date.startsWith(next)).sort((a,b) => a.date.localeCompare(b.date))[0]?.date || next + '-01';
  });
  const [filter, setFilter] = useState<Filter>('all');
  const [performerFilter, setPerformerFilter] = useState('');
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState<{profile: Profile; venue: Venue} | null>(null);
  const [seatVenue, setSeatVenue] = useState<Venue>('rokusan');
  const [bookingVenue, setBookingVenue] = useState<Venue>('rokusan');
  const [bookingDate, setBookingDate] = useState(selectedDate);
  const [session, setSession] = useState(1);
  const [guests, setGuests] = useState(2);
  const [planIndex, setPlanIndex] = useState(0);
  const [preference, setPreference] = useState('');
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    const current = japanDate(new Date());
    setToday(current);
    setSelectedDate(previous => previous.startsWith(nextMonth(current.slice(0,7))) ? previous : nextMonth(current.slice(0,7)) + '-01');
    setBookingDate(previous => previous < current ? current : previous);
    setNow(Date.now());
    const syncHash = () => {
      const hash = window.location.hash.slice(1) as Tab;
      setTab(tabs.some(t => t.id === hash) ? hash : 'calendar');
    };
    syncHash(); window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);
  function navigate(to: Tab) {
    setTab(to); window.location.hash = to; window.scrollTo({top:0,behavior:'smooth'});
  }
  function changeMonth(offset: number) {
    setMonthOffset(offset);
    const m = offset === 0 ? today.slice(0,7) : nextMonth(today.slice(0,7));
    setSelectedDate(offset === 0 ? today : m + '-01');
  }
  const shownVenues = filter === 'all' ? venues : [filter];
  const people = shownVenues.flatMap(v => (snapshot.venues[v]?.profiles || []).map(p => ({profile:p, venue:v})));
  const matchingPeople = people.filter(p => p.profile.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  const performerOptions = [...new Set([...shownVenues.flatMap(v => (snapshot.venues[v]?.profiles || []).map(p => p.name)), ...allSchedules.filter(r => shownVenues.includes(r.venue)).map(r => r.performer)])].sort();
  const events = shownVenues.flatMap(v => (snapshot.venues[v]?.events || []).map(e => ({...e, venue:v})))
    .filter(e => e.date.startsWith(month) && (!performerFilter || e.title.toLowerCase().includes(performerFilter.toLowerCase()))).sort((a,b) => a.date.localeCompare(b.date));
  const rows = allSchedules.filter(r => shownVenues.includes(r.venue) && r.date.startsWith(month) && (!performerFilter || r.performer.toLowerCase() === performerFilter.toLowerCase()));
  const selectedEvents = events.filter(e => e.date === selectedDate);
  const selectedRows = rows.filter(r => r.date === selectedDate);
  const upcoming = events.filter(e => e.date >= selectedDate).slice(0,3);
  const bookingPlans = snapshot.venues[bookingVenue]?.plans || [];
  const plan = bookingPlans[planIndex] || bookingPlans[0];
  const lastUpdated = Object.values(snapshot.venues).map(v => v?.updatedAt || '').filter(Boolean).sort()[0];
  const stale = !lastUpdated || now - new Date(lastUpdated).getTime() > 48 * 3600000;
  function openBooking(v: Venue, date = selectedDate, seat?: MapSeat) {
    const firstSelectable = (snapshot.venues[v]?.plans || []).findIndex(p => p.selectable);
    setBookingVenue(v); setBookingDate(date < today ? today : date); setPlanIndex(seat ? seat.planIndex ?? Math.max(0, firstSelectable) : 0);
    setPreference(seat?.id || ''); setSession(1); setExtra(0); navigate('booking');
  }
  const updateLabel = lastUpdated ? formatJapanTimestamp(lastUpdated) : '尚無資料';
  return <>
    <header className="topbar"><div className="header-inner">
      <button className="brand" onClick={() => navigate('calendar')} aria-label="63 Angels 首頁">
        <span className="brand-mark"><Icon name="spark" size={27}/></span>
        <span className="brand-type"><strong>63 ANGELS</strong><small>BOOKING GUIDE</small></span>
      </button>
      <nav className="main-nav" aria-label="主選單">{tabs.map(t =>
        <button key={t.id} className={tab === t.id ? 'active' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => navigate(t.id)}>
          <Icon name={t.icon} size={18}/>{t.label}
        </button>)}</nav>
      <div className="header-location"><Icon name="pin" size={16}/> ROPPONGI</div>
    </div></header>
    <main className="page-shell">
      {tab === 'calendar' && <>
        <section className="hero">
          <StageArt/>
          <div className="hero-content">
            <div className="hero-kicker"><span className="pulse"/> TOKYO SHOW GUIDE</div>
            <h1>六本木演出指南</h1>
            <p>探索兩間劇場的演出行程、表演者與座位，規劃你的下一場精彩演出。</p>
            <div className="hero-actions">
              <button className="button hero-primary" onClick={() => {changeMonth(1); document.getElementById('calendar-section')?.scrollIntoView({behavior:'smooth'});}}>
                <Icon name="calendar" size={18}/> 查看下月行事曆 <Icon name="arrow" size={17}/>
              </button>
              <button className="button hero-secondary" onClick={() => navigate('seats')}><Icon name="seat" size={18}/> 探索座位</button>
            </div>
          </div>
        </section>
        <section id="calendar-section" className="section">
          <div className="section-heading">
            <div><div className="eyebrow">SHOW CALENDAR</div><h2>演出行事曆</h2></div>
            <div className={'sync-label' + (stale ? ' stale' : '')}><Icon name="clock" size={15}/> {stale ? '資料可能已過期' : '資料更新'} · {updateLabel} JST</div>
          </div>
          {snapshot.aggregate && <p className="notice-inline sync-warning">
            主班表為第三方彙整，最後成功擷取 {formatJapanTimestamp(snapshot.aggregate.fetchedAt)} JST。
            {' '}<External href={snapshot.aggregate.source}>查看試算表</External>
            {snapshot.aggregate.publishedAt && <> · 公告 {formatJapanTimestamp(snapshot.aggregate.publishedAt)} JST</>}
            {snapshot.aggregate.post && <> · <External href={snapshot.aggregate.post}>原始公告</External></>}
          </p>}
          <p className="small-note">每日約日本時間 06:00 自動更新。個人公告與 Instagram 精選仍需核對，場次未公布時會保留未知。</p>
          {Object.keys(snapshot.errors).length > 0 && <p className="notice-inline sync-warning">部分來源更新失敗，目前顯示上次成功資料。</p>}
          <div className="calendar-layout">
            <div className="panel calendar-panel">
              <div className="calendar-toolbar">
                <div className="month-title"><span className="calendar-icon"><Icon name="calendar" size={21}/></span><h3>{monthLabel(month)}</h3></div>
                <div className="month-toggle"><button className={monthOffset === 0 ? 'active' : ''} onClick={() => changeMonth(0)}>本月</button><button className={monthOffset === 1 ? 'active' : ''} onClick={() => changeMonth(1)}>下月</button></div>
              </div>
              <div className="calendar-filters">
                <VenueFilter value={filter} onChange={v => {setFilter(v);setPerformerFilter('');}}/>
                <select className="performer-filter" aria-label="篩選表演者班表" value={performerFilter} onChange={e => setPerformerFilter(e.target.value)}>
                  <option value="">所有表演者</option>{performerOptions.map(name => <option key={name} value={name}>{name}</option>)}
                </select>
              </div>
              <div className="calendar-grid">
                {weekdays.map((d,i) => <div key={d} className={'weekday' + (i === 0 ? ' sunday' : '')}>週{d}</div>)}
                {calendarCells(month).map((date,i) => {
                  if (!date) return <div key={'blank'+i} className="empty-day"/>;
                  const has = shownVenues.filter(v => (!performerFilter && snapshot.venues[v]?.calendar[date] === 'booking') || rows.some(r => r.date === date && r.venue === v));
                  return <button key={date} className={'day' + (selectedDate === date ? ' selected' : '')} aria-pressed={selectedDate === date} aria-label={date} onClick={() => setSelectedDate(date)}>
                    <span>{Number(date.slice(-2))}</span><span className="day-dots">{has.map(v => <i className={v} key={v}/>)}</span>
                  </button>;
                })}
              </div>
              <div className="legend"><span><i className="rokusan"/> ROKUSAN ANGEL</span><span><i className="spark"/> SUPER SPARK</span><small>圓點代表官網有預約入口或已公布班表</small></div>
            </div>
            <aside className="panel day-panel">
              <div className="eyebrow">DAY DETAILS</div>
              <div className="day-panel-title"><h3>{shortDate(selectedDate)} <small>週{weekdays[new Date(selectedDate+'T00:00:00Z').getUTCDay()]}</small></h3><span className="date-pill">當日資訊</span></div>
              <div className="day-divider"/>
              {selectedEvents.length ? selectedEvents.map((e,i) => <div className="event-item" key={e.venue+i}><VenueBadge venue={e.venue}/><strong>{e.title}</strong></div>) :
                <p className="muted day-empty">此日期沒有已收錄的活動公告。</p>}
              {selectedRows.map((r,i) => <div className="event-item" key={r.venue+r.performer+i}><VenueBadge venue={r.venue}/><strong>{r.performer} · {r.sessions.length ? '第 ' + r.sessions.join('、') + ' 場' : '場次未公布'}</strong><span className="muted">{r.kind === 'event' ? '活動公告場次' : r.kind === 'aggregate' ? '第三方彙整・可能異動' : '已確認出勤'}</span><External href={r.source}>班表來源</External></div>)}
              {!selectedRows.length && <p className="notice-inline"><Icon name="info" size={16}/> 個人出勤班表尚未確認</p>}
              <div className="day-divider"/>
              <div className="mini-heading">官網預約入口</div>
              {shownVenues.map(v => <button key={v} className="venue-action" onClick={() => openBooking(v)}><span><i className={v}/>{venueLabel(v)}</span><Icon name="arrow" size={17}/></button>)}
              <p className="small-note">空位與實際演出以官網最新公告為準。</p>
            </aside>
          </div>
        </section>
        <section className="section">
          <div className="section-heading"><div><div className="eyebrow">UPCOMING EVENTS</div><h2>近期活動</h2></div></div>
          {upcoming.length ? <div className="event-cards">{upcoming.map((e,i) => <button key={e.venue+e.date+i} className="event-card" onClick={() => {setSelectedDate(e.date); document.getElementById('calendar-section')?.scrollIntoView({behavior:'smooth'});}}>
            <span className="event-date">{shortDate(e.date)}</span><VenueBadge venue={e.venue}/><strong>{e.title}</strong><Icon name="arrow" size={17}/>
          </button>)}</div> : <div className="panel empty-state">此月份尚無其他已收錄活動。</div>}
        </section>
        <section className="section">
          <div className="section-heading"><div><div className="eyebrow">MEET THE PERFORMERS</div><h2>認識表演者</h2></div>
            <button className="text-link" onClick={() => navigate('people')}>查看全部 <Icon name="arrow" size={17}/></button></div>
          <div className="profile-grid preview">{venues.flatMap(v => (snapshot.venues[v]?.profiles || []).slice(0,3).map(p => ({profile:p,venue:v}))).map(p =>
            <ProfileCard key={p.venue+p.profile.id} {...p} onClick={() => setProfile(p)}/>)}</div>
        </section>
      </>}
      {tab === 'people' && <section className="inner-page">
        <div className="page-heading"><div className="eyebrow">PERFORMERS</div><h1>表演者圖鑑</h1><p>瀏覽官方公開介紹，查看已確認的演出日期。</p></div>
        <div className="filter-row"><VenueFilter value={filter} onChange={setFilter}/>
          <label className="search"><Icon name="search" size={18}/><input placeholder="搜尋表演者名稱" value={search} onChange={e => setSearch(e.target.value)}/></label></div>
        <p className="muted">{matchingPeople.length} 位表演者</p>
        <div className="profile-grid">{matchingPeople.map(p => <ProfileCard key={p.venue+p.profile.id} {...p} onClick={() => setProfile(p)}/>)}</div>
        {!matchingPeople.length && <div className="panel empty-state">找不到符合條件的表演者。</div>}
      </section>}
      {tab === 'seats' && <section className="inner-page">
        <div className="page-heading"><div className="eyebrow">SEATS & PRICING</div><h1>座位與票價</h1><p>點選官方配置圖上的座位，查看舞台示意視角與方案資訊。</p></div>
        <VenueFilter value={seatVenue} all={false} onChange={v => {if (v !== 'all') setSeatVenue(v);}}/>
        <div className="panel spacious"><SeatExplorer key={seatVenue} venue={seatVenue} plans={snapshot.venues[seatVenue]?.plans || []}
          onPlan={(seat) => openBooking(seatVenue, selectedDate, seat)}/></div>
        <div className="section-heading"><div><div className="eyebrow">PRICE LIST</div><h2>方案價目表</h2></div><External href={sites[seatVenue].system}>官方價格頁</External></div>
        <div className="price-grid">{(snapshot.venues[seatVenue]?.plans || []).map((p,i) => <div className="panel price-card" key={p.id}>
          <strong>{p.name}</strong><b>{yen(p.price)}</b><p>{p.detail}</p><button className="text-link" onClick={() => {openBooking(seatVenue); setPlanIndex(i);}}>模擬此方案 <Icon name="arrow" size={16}/></button>
        </div>)}</div>
      </section>}
      {tab === 'booking' && <section className="inner-page">
        <div className="page-heading"><div className="eyebrow">BOOKING PLANNER</div><h1>模擬預約</h1><p>先整理預約需求與估算費用，再前往官方網站完成操作。</p></div>
        <div className="booking-layout">
          <div className="panel spacious form-panel">
            <h2>預約資訊</h2>
            <label className="field">店家<select value={bookingVenue} onChange={e => {setBookingVenue(e.target.value as Venue);setPlanIndex(0);setPreference('');}}>
              {venues.map(v => <option value={v} key={v}>{sites[v].name}</option>)}</select></label>
            <div className="form-pair">
              <label className="field">日期<input type="date" min={today} value={bookingDate} onChange={e => setBookingDate(e.target.value)}/></label>
              <label className="field">場次<select value={session} onChange={e => setSession(Number(e.target.value))}>{[1,2,3].map(n => <option key={n} value={n}>第 {n} 場</option>)}</select></label>
            </div>
            <div className="form-pair">
              <label className="field">人數<input type="number" min="1" max="100" step="1" value={guests} onChange={e => setGuests(Math.max(1,Math.min(100,Math.floor(Number(e.target.value) || 1))))}/></label>
              <label className="field">座位偏好<input value={preference} placeholder="例如 S1，可留空" onChange={e => setPreference(e.target.value)}/></label>
            </div>
            <label className="field">方案<select value={planIndex} onChange={e => setPlanIndex(Number(e.target.value))}>
              {bookingPlans.map((p,i) => <option key={p.id} value={i}>{p.name} · {yen(p.price)}</option>)}</select></label>
            <label className="field">每人額外費用（日圓）<input type="number" min="0" value={extra} onChange={e => setExtra(Math.max(0,Math.min(1000000,Math.floor(Number(e.target.value) || 0))))}/></label>
            {plan && !plan.selectable && <p className="notice-inline">此方案無法指定座位，座位偏好僅供參考。</p>}
            {snapshot.venues[bookingVenue]?.calendar[bookingDate] === 'closed' && <p className="notice-inline">官網快照標示此日休業，請確認其他日期。</p>}
          </div>
          <aside className="panel spacious booking-summary">
            <div className="eyebrow">BOOKING SUMMARY</div><h2>預約摘要</h2>
            <div className="total">{plan ? yen(estimate(plan.price, guests, extra)) : '—'}</div><p className="muted">預估總額 · {guests} 人</p>
            <div className="day-divider"/>
            <p><b>{sites[bookingVenue].name}</b></p><p>{bookingDate || '尚未選擇日期'} · 第 {session} 場</p>
            <p>{plan?.name || '尚無方案'} {preference && plan?.selectable ? '· '+preference : ''}</p>
            <h3>官網操作提示</h3>
            <ol><li>開啟官網預約頁，選擇 <b>{bookingDate || '日期'}</b>。</li><li>選擇 <b>第 {session} 部</b> 與 <b>{guests} 名</b>。</li>
              <li>選擇 <b>{plan?.name || '方案'}</b>{plan?.selectable && preference ? '，並確認座位 '+preference+' 是否可選' : '，依官網顯示確認座位方式'}。</li>
              <li>核對即時空位、活動價格與取消規則，再於官網完成預約。</li></ol>
            {bookingVenue === 'rokusan' && plan?.name.includes('VIPソファ') ? <p className="notice-inline">此方案需依官網說明電話預約。</p> :
              <External href={sites[bookingVenue].booking} className="button primary full">前往官方預約</External>}
            <p className="small-note">此處僅供試算，尚未成立預約。最終價格與空位以官網為準。</p>
          </aside>
        </div>
      </section>}
    </main>
    <footer><div className="footer-inner"><span>63 ANGELS · BOOKING GUIDE</span><span>公開資訊整理 · 日本時間 · 預約請以官方網站為準</span></div></footer>
    {profile && <ProfileDialog {...profile} schedules={allSchedules} today={today} onClose={() => setProfile(null)}/>}
  </>;
}
