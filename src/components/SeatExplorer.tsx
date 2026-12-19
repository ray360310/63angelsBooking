'use client';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { layouts, type MapSeat } from '../lib/seats';
import { seatView, type Venue, type Plan } from '../lib/domain';
import { sites } from '../lib/sites';
import { Icon } from './Icon';
const SeatScene = dynamic(() => import('./SeatScene'), { ssr: false, loading: () => <div className="scene scene-fallback">載入座位視角…</div> });

export function SeatExplorer({venue, plans, onPlan}: {venue: Venue; plans: Plan[]; onPlan: (seat: MapSeat) => void}) {
  const layout = layouts[venue];
  const [selected, setSelected] = useState(layout.seats[0].id);
  const [view, setView] = useState(false);
  const seat = layout.seats.find(s => s.id === selected) || layout.seats[0];
  const info = seatView(seat, layout.stage);
  return <div className="seat-explorer">
    <div className="map-wrap" style={{aspectRatio: layout.width + '/' + layout.height}}>
      {/* Official diagram remains linked to its source. */}
      <img src={layout.image} alt={sites[venue].name + ' 官方座位配置圖'} />
      {layout.seats.map(s => <button key={s.id} className={'map-point' + (s.id === selected ? ' active' : '')}
        style={{left: (s.x / layout.width * 100) + '%', top: (s.y / layout.height * 100) + '%'}}
        title={s.id} aria-label={'選擇座位 ' + s.id} aria-pressed={s.id === selected} onClick={() => {setSelected(s.id); setView(false);}} />)}
    </div>
    <div className="seat-detail">
      <div className="eyebrow">SEAT PREVIEW</div>
      <h3>座位 {seat.id}</h3>
      <p className="muted">依官方配置圖標示，視角與距離為示意。</p>
      <label className="field">選擇座位
        <select value={selected} onChange={e => {setSelected(e.target.value); setView(false);}}>
          {layout.seats.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}
        </select>
      </label>
      <div className="seat-stats"><span>樓層 <b>{seat.floor === 2 ? '二樓席' : venue === 'rokusan' ? 'B2' : 'B1'}</b></span><span>方向 <b>{Math.round(info.angle)}°</b></span></div>
      {seat.planIndex !== null && plans[seat.planIndex] && <p className="muted">參考方案 {plans[seat.planIndex].name} · ¥{plans[seat.planIndex].price.toLocaleString()}</p>}
      <button className="button primary full" onClick={() => setView(!view)}><Icon name="seat" size={18}/>{view ? '關閉視角' : '顯示舞台示意視角'}</button>
      {view && <SeatScene seat={seat} layout={layout}/>}
      <button className="button outline full" onClick={() => onPlan(seat)}>前往模擬預約 <Icon name="arrow" size={17}/></button>
      <a className="text-link" href={sites[venue].system} target="_blank" rel="noreferrer">查看官方配置與價格 <Icon name="external" size={14}/></a>
    </div>
  </div>;
}
