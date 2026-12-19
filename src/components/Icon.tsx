import type { SVGProps } from 'react';
const paths = {
  star: <><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/></>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0112 0v2m1-15a3 3 0 010 6m2 3a5 5 0 013 5v1"/></>,
  seat: <><path d="M6 13V7a4 4 0 014-4h4a4 4 0 014 4v6M5 13h14a2 2 0 012 2v3H3v-3a2 2 0 012-2zm1 5v3m12-3v3"/></>,
  ticket: <><path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M14 7v2m0 2v2m0 2v2"/></>,
  arrow: <><path d="M4 12h15m-6-6l6 6-6 6"/></>,
  external: <><path d="M13 5h6v6m0-6l-9 9"/><path d="M10 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-4"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/></>,
  search: <><circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/></>,
  chevron: <path d="M9 5l7 7-7 7"/>,
  close: <path d="M6 6l12 12M18 6L6 18"/>,
  spark: <><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/><path d="M20 17l.8 2.2L23 20l-2.2.8L20 23l-.8-2.2L17 20l2.2-.8z"/></>
};
export type IconName = keyof typeof paths;
export function Icon({name, size = 20, ...props}: SVGProps<SVGSVGElement> & {name: IconName; size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
