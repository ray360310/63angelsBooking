export function StageArt() {
  return <svg className="stage-art" viewBox="0 0 560 270" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="beamA" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffbe8e" stopOpacity=".65"/><stop offset="1" stopColor="#ff9de1" stopOpacity=".02"/></linearGradient>
      <linearGradient id="beamB" x1="1" y1="0" x2="0" y2="1"><stop stopColor="#b69bff" stopOpacity=".8"/><stop offset="1" stopColor="#ce7cff" stopOpacity=".02"/></linearGradient>
      <linearGradient id="rim" x1="0" x2="1" y1="0" y2="0"><stop stopColor="#a380ff"/><stop offset=".55" stopColor="#ffb6db"/><stop offset="1" stopColor="#ffc08c"/></linearGradient>
      <radialGradient id="glow"><stop stopColor="#ec83d0" stopOpacity=".44"/><stop offset="1" stopColor="#a365ff" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="302" cy="191" rx="230" ry="79" fill="url(#glow)"/>
    <path d="M126 19l-35 173 230 13L140 19z" fill="url(#beamA)"/>
    <path d="M475 15L280 204l224-26L488 18z" fill="url(#beamB)"/>
    <path d="M237 7l-76 181 210 8L248 9z" fill="url(#beamB)" opacity=".55"/>
    <path d="M126 19l-35 173m49-173l181 186M475 15L280 204M488 18l16 160" stroke="#e5b6fc" strokeOpacity=".26"/>
    <path d="M75 210c0-19 97-36 220-36s220 17 220 36v13c0 22-98 38-220 38S75 245 75 223z" fill="#39205c" stroke="#ad81df" strokeOpacity=".5"/>
    <ellipse cx="295" cy="208" rx="220" ry="36" fill="#573174" stroke="url(#rim)" strokeWidth="2"/>
    <ellipse cx="295" cy="208" rx="185" ry="28" stroke="#e9a9ef" strokeOpacity=".5"/>
    <ellipse cx="295" cy="208" rx="145" ry="20" stroke="#e9a9ef" strokeOpacity=".35"/>
    <path d="M76 220c26 21 121 35 219 35 105 0 194-15 219-35" stroke="url(#rim)" strokeWidth="2"/>
    <g fill="#ffccaf"><circle cx="126" cy="19" r="4"/><circle cx="140" cy="19" r="3"/></g>
    <g fill="#d8baff"><circle cx="475" cy="15" r="4"/><circle cx="488" cy="18" r="3"/></g>
    <g fill="#ffd4b4"><path d="M301 63l3 12 12 3-12 3-3 12-3-12-12-3 12-3z"/><path d="M419 101l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></g>
    <g fill="#d8baff"><path d="M188 98l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><circle cx="352" cy="45" r="2"/><circle cx="91" cy="114" r="2"/></g>
    <text x="295" y="214" textAnchor="middle" fill="#f5d8ed" fontSize="11" letterSpacing="5" fontFamily="sans-serif">STAGE</text>
  </svg>;
}
