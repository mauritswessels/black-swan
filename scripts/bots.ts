/**
 * Bot players for multiplayer tests (1.12): each plays one country the way a person might,
 * clicking about with a purpose: marching divisions to the border and into enemy land, changing
 * taxes and production, declaring war, offering peace, proposing pacts to the other players and
 * answering the decisions on their desk. Their choices come from a seeded random-number generator,
 * so the same game gives the same orders.
 *
 * The orders are stamped (players.ts) with the day they are to take effect, a few days after the
 * day they were given, as they would be when sent over the internet in a game with friends.
 */
import { aiEconomyOrders } from '../src/sim/aiEconomy';
import { alive } from '../src/sim/diplomacy';
import { PROVINCES } from '../src/sim/map';
import type { Stamped } from '../src/sim/players';
import { Rng, seedFrom } from '../src/sim/rng';
import type { Order, World } from '../src/sim/types';
import { atWar } from '../src/sim/war';

/** One bot's orders for today. */
export function botOrders(w: World, me: string, seed: string): Order[] {
  if (!alive(w, me)) return [];
  const rng = new Rng(seedFrom(`${seed}:${w.day}:${me}`));
  const pick = <T>(xs: T[]): T | undefined => (xs.length ? xs[Math.floor(rng.next() * xs.length)] : undefined);
  const out: Order[] = [];
  // Every decision is answered, at random, a few days after it lands.
  for (const x of w.diplomacy.decisions) if (x.country === me && rng.chance(0.4)) out.push({ type: 'decide', by: me, id: x.id, option: Math.floor(rng.next() * x.options.length) });
  // Once a week the economy is run as the AI would run it, so the country does not fall apart.
  if (w.day % 7 === 0) out.push(...aiEconomyOrders(w, me));
  if (rng.chance(0.05)) out.push({ type: 'setTax', country: me, rate: Math.round((0.15 + rng.next() * 0.25) * 100) / 100 });
  // A few divisions march to a neighbouring province that is theirs, or an enemy's.
  const mine = w.units.filter((u) => u.owner === me && !u.path.length);
  for (let i = 0; i < 3; i++) {
    const u = pick(mine);
    if (!u) break;
    const to = pick(PROVINCES[u.at].neighbours.filter((p) => w.controller[p] === me || atWar(w, me, w.controller[p])));
    if (to !== undefined) out.push({ type: 'move', unit: u.id, to });
  }
  // Now and then a war, a peace offer, or a pact with another player.
  const neighbours = [...new Set(mine.flatMap((u) => PROVINCES[u.at].neighbours.map((p) => w.controller[p])))].filter((c) => c !== me && alive(w, c)).sort();
  if (w.day > 30 && rng.chance(0.01)) {
    const on = pick(neighbours.filter((c) => !atWar(w, me, c)));
    if (on) out.push({ type: 'declareWar', by: me, on });
  }
  const enemies = neighbours.filter((c) => atWar(w, me, c));
  if (rng.chance(0.02)) {
    const to = pick(enemies);
    if (to) out.push({ type: 'offerPeace', by: me, to, terms: rng.chance(0.5) ? 'white' : 'asHeld' });
  }
  if (rng.chance(0.01)) {
    const to = pick(w.players.filter((p) => p !== me && alive(w, p) && !atWar(w, me, p)));
    if (to) out.push({ type: 'propose', by: me, to, pact: rng.chance(0.5) ? 'alliance' : 'nonAggression' });
  }
  return out;
}

/**
 * Every bot's orders for today, stamped as the order log would stamp them: each lands 1 to 3
 * days later (more delay on a slower line), numbered in the order they reached the log.
 */
export function botLog(w: World, seed: string, next: { seq: number }): Stamped[] {
  const rng = new Rng(seedFrom(`${seed}:delay:${w.day}`));
  const out: Stamped[] = [];
  for (const country of w.players) for (const order of botOrders(w, country, seed)) out.push({ day: w.day + 1 + Math.floor(rng.next() * 3), country, seq: next.seq++, order });
  return out;
}
