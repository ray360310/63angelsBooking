import type { Venue } from './domain';

export type MapSeat = { id: string; x: number; y: number; floor: number; planIndex: number | null };
export type Layout = { width: number; height: number; image: string; stage: {x: number; y: number}; seats: MapSeat[] };
const rok: MapSeat[] = [];
const add = (list: MapSeat[], id: string, x: number, y: number, planIndex: number | null = null, floor = 1) =>
  list.push({ id, x, y, floor, planIndex });
const line = (list: MapSeat[], prefix: string, start: number, count: number, x: number, y: number, dx: number, dy: number, plan: number | null = null, floor = 1) => {
  for (let i = 0; i < count; i++) add(list, prefix + (start + i), x + i * dx, y + i * dy, plan, floor);
};
// Coordinates follow the official diagram. Seat dimensions and viewing angles are illustrative.
line(rok, 'S', 1, 6, 533, 337, 86, 0);
line(rok, 'S', 7, 6, 1218, 337, 87, 0);
line(rok, 'R', 1, 5, 966, 420, 0, 78);
line(rok, 'R', 6, 5, 1218, 420, 0, 78);
const h: [string, number, number][] = [
 ['H1-1',478,432],['H1-2',572,432],['H2',670,432],['H3',765,432],['H4',854,432],
 ['H5-1',478,525],['H5-2',572,525],['H6',670,525],['H7',765,525],['H8',851,525],
 ['H9-1',525,622],['H9-2',620,622],['H10',718,622],['H11',804,622],
 ['H12-1',539,716],['H12-2',630,716],['H13',719,716],['H14-1',577,832],['H14-2',661,832],['H15',617,920],
 ['H16',1323,432],['H17',1418,432],['H18',1516,432],['H19-1',1610,432],['H19-2',1700,432],
 ['H20',1323,525],['H21',1418,525],['H22',1516,525],['H23-1',1610,525],['H23-2',1698,525],
 ['H24',1446,630],['H25',1544,630],['H26',1638,630],['H27',1468,740],['H28',1566,740],['H29',1659,740],
 ['H30-1',1536,848],['H30-2',1619,848],['H31',1572,930]
];
h.forEach(([id,x,y]) => add(rok,id,x,y));
const p: [number,number][] = [[879,798],[814,881],[795,985],[798,1085],[835,1178],[894,1250],[1305,790],[1370,879],[1400,985],[1395,1085],[1366,1178],[1297,1248]];
p.forEach(([x,y],i) => add(rok,'P'+(i+1),x,y));
// Category colors are defined in the official booking diagram legend.
rok.forEach(seat => {
  const n = Number(seat.id.slice(1));
  if (seat.id.startsWith('S')) seat.planIndex = n <= 3 || n >= 10 ? 4 : 5;
  else if (seat.id.startsWith('R')) seat.planIndex = [4,5,9,10].includes(n) ? 4 : 5;
  else if (seat.id.startsWith('H')) {
    const row = Number(seat.id.slice(1).split('-')[0]);
    seat.planIndex = row <= 4 || (row >= 16 && row <= 19) ? 1 : 0;
  } else if (seat.id.startsWith('P')) seat.planIndex = [1,2,3,7,8,9].includes(n) ? 2 : 3;
});
// VIP sofa groups are shown as areas on the official map.
const vip: [string, number, number][] = [['VV1',205,490],['VV2',264,920],['V3',510,1330],['V4',385,1480],['V5',1550,1370],['V6',1680,1510],['V7',1810,1650]];
vip.forEach(([id,x,y]) => add(rok,id,x,y,7));
const spark: MapSeat[] = [];
add(spark,'A1',270,246,5); line(spark,'A',2,5,270,290,44,0,5);
line(spark,'B',1,5,785,290,44,0,5); add(spark,'B6',962,246,5);
line(spark,'C',1,5,273,415,0,51); add(spark,'C6',324,619);
line(spark,'D',1,8,971,488,0,48); add(spark,'D9',922,822);
line(spark,'SP',1,4,349,489,54,0,1); add(spark,'SP5',565,516,1); add(spark,'SP6',669,516,1);
line(spark,'SP',7,4,721,489,53,0,1);
line(spark,'SF',1,4,349,545,54,0,2); line(spark,'SF',5,4,721,545,53,0,2);
line(spark,'VVIP',1,2,1098,557,0,60,0,2);
line(spark,'VVIP',3,2,1209,557,62,0,0,2);
line(spark,'VVIP',5,6,1271,617,0,75,0,2);
line(spark,'VVIP',11,6,1271,995,-57,0,0,2);
line(spark,'VVIP',17,6,1094,683,0,41,0,2);
export const layouts: Record<Venue, Layout> = {
  rokusan: {
    width: 2163, height: 1866, stage: {x:1080,y:180}, seats: rok,
    image: 'https://rokusanangel.jp/wp/wp-content/uploads/2024/08/85DA7000567A34C7367220DB7EA2C8ADF3AE4605_A%E3%83%90%E3%83%BC%E3%83%AC%E3%82%B9%E3%82%AF%E6%9D%B1%E4%BA%AC%E5%BA%A7%E5%B8%AD%E8%A1%A8.png'
  },
  spark: {width:1400,height:1123,stage:{x:615,y:120},seats:spark,image:'https://superspark.tokyo/img/seatmap.b35ace2c.jpg'}
};
