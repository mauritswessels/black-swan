/**
 * Follows the end of Germany in one AI-only Story run: every 7 days from a date, who holds each
 * German province, where the German divisions stand, and the news about Germany.
 *   npx vite-node scripts/collapse.ts -- <seed> <1936|1939> <from date> [end date]
 */
import { dayOf } from '../src/sim/agenda';
import { PROVINCES } from '../src/sim/map';
import { newGame } from '../src/sim/scenario';
import { advance } from '../src/sim/game';
import { dateLabel } from '../src/sim/world';

const args = process.argv.slice(2).filter((a) => a !== '--');
const [seed, start = '1936', from = '1944-01-01', end = '1945-08-01'] = args;
let w = newGame({ mode: 'story', start: start as '1936' | '1939', player: null, seed });
const s0 = dayOf(w.startDate, from);
const days = dayOf(w.startDate, end);
const de = PROVINCES.filter((p) => p.owner === 'Germany');
let last = -1;
for (let d = 0; d < days; d++) {
  w = advance(w);
  for (const e of w.diplomacy.log) {
    if (e.id <= last) continue;
    last = e.id;
    if (w.day >= s0 && (e.countries.includes('Germany') || /Germany|German/.test(e.text))) console.log(`  ${dateLabel({ startDate: w.startDate, day: e.day })}: ${e.text}`);
  }
  if (w.day >= s0) {
    for (const e of w.forceLog) if (e.day === w.day && e.kind === 'landing') console.log(`  LAND ${dateLabel(w)}: ${e.text}`);
  }
  if (w.day < s0 || (w.day - s0) % 7) continue;
  const at = (c: (o: string) => boolean, f: (p: number) => boolean) => w.units.filter((u) => c(u.owner) && f(u.at)).length;
  const home = new Set(de.map((p) => p.id));
  const lost = de.filter((p) => w.controller[p.id] !== 'Germany').map((p) => `${p.name}:${w.controller[p.id].slice(0, 3)}`);
  const vp = de.reduce((a, p) => a + p.victoryPoints, 0);
  const vpLost = de.filter((p) => w.controller[p.id] !== 'Germany').reduce((a, p) => a + p.victoryPoints, 0);
  const g = w.units.filter((u) => u.owner === 'Germany');
  console.log(`${dateLabel(w)} gDivs ${g.length} home ${at((o) => o === 'Germany', (p) => home.has(p))} str ${Math.round(g.reduce((a, u) => a + u.strength, 0) / Math.max(1, g.length))} | in Germany: SU ${at((o) => o === 'Soviet Union', (p) => home.has(p))} West ${at((o) => ['United Kingdom', 'United States', 'Canada', 'France'].includes(o), (p) => home.has(p))} | vp lost ${vpLost}/${vp} | ${lost.join(' ')}`);
  if (w.capitulated.includes('Germany')) break;
}
