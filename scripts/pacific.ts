/**
 * One AI-only Story run, watched from the Pacific (version 1.10): Japan's oil, the southern
 * attack, the islands, aid to China and Japan's surrender, month by month.
 *   npx vite-node scripts/pacific.ts -- <seed> [end date] [1936|1939] [out.json]
 */
import fs from 'node:fs';
import { dayOf } from '../src/sim/agenda';
import { PROVINCES } from '../src/sim/map';
import { newGame } from '../src/sim/scenario';
import { advance } from '../src/sim/game';
import { dateLabel } from '../src/sim/world';
import { shipCount } from '../src/sim/sea';

const args = process.argv.slice(2).filter((a) => a !== '--');
const seed = args[0] ?? 'pacific-1';
const end = args[1] ?? '1946-01-01';
const start = (args[2] ?? '1936') as '1936' | '1939';
const out = args[3];
const SIDES = ['Japan', 'Siam', 'United States', 'United Kingdom', 'Netherlands', 'Australia', 'New Zealand', 'China', 'Manchukuo'];
const PACIFIC_ZONES = new Set(['coral', 'tasman', 'solomon', 'bismarck', 'southchina', 'malacca', 'java', 'celebes', 'arafura', 'philippine', 'marianas', 'eastchina', 'japansea', 'okhotsk', 'japanwaters', 'bering', 'northpacific', 'westcoast', 'hawaii', 'centralpacific', 'southpacific', 'eastpacific', 'bengal', 'indian']);
let w = newGame({ mode: 'story', start, player: null, seed });
const named = ['Hong Kong', 'Malaya', 'Lower Burma', 'Upper Burma', 'Luzon', 'Southern Sumatra', 'Western Java', 'Eastern Borneo', 'New Britain', 'Papua', 'Solomon Islands', 'Gilbert Islands', 'Mariana Islands', 'Palau', 'Visayas', 'Bonin Islands', 'Okinawa', 'Midway', 'Hawaii', 'Tonkin']
  .map((n) => PROVINCES.find((p) => p.name === n)!);
const rows: any[] = [];
const log: string[] = [];
let last = -1;
const t0 = Date.now();
const days = dayOf(w.startDate, end) - w.day;
for (let d = 0; d < days; d++) {
  w = advance(w);
  for (const e of w.diplomacy.log) {
    if (e.id <= last) continue;
    last = e.id;
    if (e.countries.some((c) => SIDES.includes(c))) log.push(`${dateLabel({ startDate: w.startDate, day: e.day })}: ${e.text}`);
  }
  if (!/^1 /.test(dateLabel(w))) continue;
  if (w.day < dayOf(w.startDate, '1940-06-01')) continue;
  const n = (c: string, f: (p: number) => boolean = () => true) => w.units.filter((u) => u.owner === c && f(u.at)).length;
  const ships = (c: string) => Math.round(w.fleets.filter((f) => f.owner === c && PACIFIC_ZONES.has(f.zone)).reduce((a, f) => a + shipCount(f), 0));
  const p = w.story.pacific;
  const ll = w.story.lendLease?.total ?? {};
  rows.push({
    date: dateLabel(w),
    oil: p ? Math.round(p.oil * 10) / 10 : null, indies: p?.month ? Math.round(p.month.indies * 100) / 100 : 0, sunk: p?.month ? Math.round(p.month.sunk * 100) / 100 : 0,
    jp: n('Japan'), jpSouth: n('Japan', (x) => ['United Kingdom', 'United States', 'Netherlands', 'Australia'].includes(PROVINCES[x].owner)), us: n('United States', (x) => x >= 280), uk: n('United Kingdom', (x) => x >= 280 && !['Egypt', 'Libya'].includes(PROVINCES[x].owner)), au: n('Australia'),
    jpShips: ships('Japan'), usPac: ships('United States'),
    ll: Object.fromEntries(Object.entries(ll).map(([k, v]) => [k.slice(0, 6), Math.round(v.sent)])),
    held: named.map((x) => `${x.name.slice(0, 8)}:${w.controller[x.id].slice(0, 3)}`).join(' '),
  });
}
const res = { seed, rows, log, ms: (Date.now() - t0) / days };
if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
else {
  for (const r of rows) console.log(JSON.stringify(r));
  console.log(log.join('\n'));
  console.log(`${res.ms.toFixed(1)} ms a day`);
}
