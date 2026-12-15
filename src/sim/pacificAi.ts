/**
 * The Pacific landings of an AI country (version 1.10): Japan's southern operation of December
 * 1941 to May 1942, and the American and Australian landings on the road back.
 *
 * These were planned months ahead and went in on a timetable, several at once, with divisions
 * gathered for them in advance. The army commander (ai.ts), which plans landings one at a time with
 * whatever is left over from the fronts on land, does not do that well, so the landings of the
 * operations marked `wave` (operations.ts) are ordered here: for each operation under way, the
 * nearest rested divisions not needed on a front sail for the first of its beaches still held by
 * the enemy, once their side's fleet holds the sea off it (fleet orders, aiForces.ts).
 *
 * Pure TypeScript with no UI.
 */
import { km } from './air';
import { PROVINCES } from './map';
import { shipPlan } from './navy';
import { activeOperations, landedOperations } from './operations';
import { keepAt } from './pacific';
import { COAST, type SeaPicture } from './sea';
import type { Order, Unit, World } from './types';
import { atWar } from './war';
import { isHuman } from './players';

/** Divisions an operation's landing may be short of its size and still go in (a smaller first wave). */
const SHORT = 0.5;

export function waveLandings(w: World, country: string, sea: SeaPicture, friends: Map<string, Set<string>>): Order[] {
  if (w.mode !== 'story' || isHuman(w, country) || !w.story.pacific) return [];
  const ashore = landedOperations(w, country);
  const ops = activeOperations(w, country).filter((o) => o.wave && o.kind === 'landing' && !ashore.includes(o));
  if (!ops.length) return [];
  const mates = friends.get(country);
  const friendly = (p: number) => w.controller[p] === country || !!mates?.has(w.controller[p]);
  const enemy = (p: number) => atWar(w, country, w.controller[p]);
  // Divisions on their way to a beach already.
  const storming = new Map<number, number>();
  for (const u of w.units) if (u.owner === country && (u.sea?.landing || u.landing)) {
    const to = u.sea?.to ?? u.path[u.path.length - 1];
    storming.set(to, (storming.get(to) ?? 0) + 1);
  }
  // Who may go: rested divisions standing still in a friendly coastal province with no enemy next to it,
  // never the last one there, nor an island garrison (pacific.ts GARRISONS).
  const count = new Map<number, number>();
  for (const u of w.units) if (u.owner === country && !u.sea && !u.landing) count.set(u.at, (count.get(u.at) ?? 0) + 1);
  const left = new Map(count);
  const pool: Unit[] = w.units.filter(
    (u) => u.owner === country && !u.sea && !u.landing && !u.path.length && u.organisation >= 60 && COAST[u.at].length > 0 && friendly(u.at) && !PROVINCES[u.at].neighbours.some(enemy),
  );
  const taken = new Set<number>();
  const orders: Order[] = [];
  for (const op of ops) {
    const beach = op.targets.find((p) => enemy(p));
    if (beach === undefined || storming.has(beach)) continue;
    if (!COAST[beach].some((z) => sea.status(country, z) === 'own')) continue;
    const want = op.size;
    const near = pool
      .filter((u) => !taken.has(u.id) && (left.get(u.at) ?? 0) > Math.max(1, keepAt(w, country, u.at)))
      .sort((a, b) => km(a.at, beach) - km(b.at, beach) || a.id - b.id);
    const force: Unit[] = [];
    for (const u of near) {
      if (force.length >= want) break;
      if ((left.get(u.at) ?? 0) <= Math.max(1, keepAt(w, country, u.at))) continue;
      if ('why' in shipPlan(w, sea, friends, u, beach)) continue;
      force.push(u);
      left.set(u.at, left.get(u.at)! - 1);
    }
    if (force.length < Math.max(1, Math.ceil(SHORT * want))) {
      for (const u of force) left.set(u.at, left.get(u.at)! + 1);
      continue;
    }
    for (const u of force) {
      taken.add(u.id);
      orders.push({ type: 'ship', unit: u.id, to: beach });
    }
    storming.set(beach, force.length);
  }
  return orders;
}
