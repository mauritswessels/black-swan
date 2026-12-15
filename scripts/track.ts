/**
 * One AI-only Story run, tracked month by month: when the key events happen and how Germany's
 * war is going. Used by scripts/sweep.mjs to compare many seeds.
 *   npx vite-node scripts/track.ts -- <seed> <1936|1939> [out.json]
 */
import fs from 'node:fs';
import { dayOf } from '../src/sim/agenda';
import { PROVINCES } from '../src/sim/map';
import { newGame } from '../src/sim/scenario';
import { economyView } from '../src/sim/economy';
import { advance } from '../src/sim/game';
import { dateLabel } from '../src/sim/world';

const args = process.argv.slice(2).filter((a) => a !== '--');
const seed = args[0] ?? 'track-1';
const start = (args[1] ?? '1936') as '1936' | '1939';
const out = args[2];
const END = '1946-01-01';
let w = newGame({ mode: 'story', start, player: null, seed });
const days = dayOf(start === '1936' ? '1936-01-01' : '1939-09-01', END);
const id = (n: string) => PROVINCES.find((p) => p.name === n)!.id;
const MOSCOW = id('Moscow');
const soviet = PROVINCES.filter((p) => p.owner === 'Soviet Union');
const german = PROVINCES.filter((p) => p.owner === 'Germany');
const events: Record<string, string> = {};
const EV: [string, RegExp][] = [
  ['poland', /^Poland surrenders/], ['france', /^France (surrenders|signs an armistice)/], ['yugoslavia', /^Yugoslavia surrenders/],
  ['greece', /^Greece surrenders/], ['barbarossa', /Germany declares war on (the )?Soviet Union/], ['italyArmistice', /Italy signs an armistice/],
  ['germany', /^Germany surrenders/], ['soviet', /Soviet Union surrenders/], ['uk', /^United Kingdom surrenders/],
  ['mussolini', /dismisses Mussolini|has Mussolini arrested/], ['pearl', /Pearl Harbor/], ['japan', /Japan accepts the Allies/],
];
const BURMA = ['Lower Burma', 'Upper Burma'].map(id);
const ROME = id('Lazio');
const region = (...owners: string[]) => new Set(PROVINCES.filter((p) => owners.includes(p.owner)).map((p) => p.id));
const REGIONS = [region('France', 'Belgium', 'Netherlands', 'Luxembourg'), region('Italy'), region('Germany', 'Austria', 'Czechoslovakia'), region('Soviet Union', 'Poland', 'Romania', 'Hungary', 'Lithuania', 'Latvia', 'Estonia', 'Bulgaria', 'Yugoslavia'), region('Norway', 'Finland', 'Denmark')];
const WESTERN = ['United Kingdom', 'United States', 'Canada', 'France', 'Australia', 'New Zealand', 'South Africa'];
const BERLIN = PROVINCES.find((p) => p.capital && p.owner === 'Germany')!.id;
/** The first day a province changes hands from its 1936 owner's side to the other (or back). */
let last = -1;
const months: any[] = [];
const t0 = Date.now();
for (let d = 0; d < days; d++) {
  w = advance(w);
  for (const e of w.diplomacy.log) {
    if (e.id <= last) continue;
    last = e.id;
    for (const [k, re] of EV) if (!events[k] && re.test(e.text)) events[k] = dateLabel({ startDate: w.startDate, day: e.day });
  }
  if (!events.moscow && w.controller[MOSCOW] !== 'Soviet Union') events.moscow = dateLabel(w);
  if (events.pearl && !events.burmaLost && BURMA.every((p) => w.controller[p] !== 'United Kingdom')) events.burmaLost = dateLabel(w);
  if (events.burmaLost && !events.burmaBack && BURMA.some((p) => w.controller[p] === 'United Kingdom')) events.burmaBack = dateLabel(w);
  if (!events.rome && events.italyArmistice && !['Italy', 'Germany'].includes(w.controller[ROME])) events.rome = dateLabel(w);
  const date = dateLabel(w);
  if (/^1 /.test(date) && w.day > 0) {
    const n = (c: string) => w.units.filter((u) => u.owner === c);
    const g = n('Germany');
    const ge = w.economies['Germany'];
    const gv = economyView(w, 'Germany');
    months.push({
      date,
      gDivs: g.length,
      gStr: g.length ? Math.round(g.reduce((a, u) => a + u.strength, 0) / g.length) : 0,
      gMan: Math.round(ge.manpower),
      gMil: Math.floor(gv.mil),
      gStab: Math.round(ge.stability),
      gWS: Math.round(ge.warSupport),
      gInf: Math.round(ge.inflation),
      gLost: german.filter((p) => w.controller[p.id] !== 'Germany').length,
      sLost: soviet.filter((p) => w.controller[p.id] !== 'Soviet Union').length,
      sDivs: n('Soviet Union').length,
      ukDivs: n('United Kingdom').length,
      itDivs: n('Italy').length,
      war: w.wars.length,
      gSubs: +w.fleets.filter((f) => f.owner === 'Germany').reduce((a, f) => a + f.ships.submarine, 0).toFixed(1),
      gShips: +w.fleets.filter((f) => f.owner === 'Germany').reduce((a, f) => a + f.ships.capital + f.ships.escort, 0).toFixed(1),
      ukBlock: +(w.economies['United Kingdom']?.blockade ?? 0).toFixed(2),
      usDivs: n('United States').length,
      jpDivs: n('Japan').length,
      cnInf: Math.round(w.economies['China']?.inflation ?? 0),
      cnPrice: Math.round(w.economies['China']?.priceLevel ?? 0),
      berlin: w.controller[BERLIN] === 'Germany' ? 0 : 1,
      berlinDivs: w.units.filter((u) => u.owner === 'Germany' && u.at === BERLIN).length,
      // German divisions and the Western Allies' by region: [west, italy, germany, east].
      gReg: REGIONS.map((r) => w.units.filter((u) => u.owner === 'Germany' && r.has(u.at)).length),
      aReg: REGIONS.map((r) => w.units.filter((u) => WESTERN.includes(u.owner) && r.has(u.at)).length),
      itDivsNow: n('Italy').length,
    });
  }
  if (events.germany && events.soviet) break;
  if (w.capitulated.includes('Germany') && (w.capitulated.includes('Japan') || !w.economies['Japan'])) break;
}
const res = { seed, start, events, months, ms: (Date.now() - t0) / days };
if (out) fs.writeFileSync(out, JSON.stringify(res));
else console.log(JSON.stringify(res, null, 1));
