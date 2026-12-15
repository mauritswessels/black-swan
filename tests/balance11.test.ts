/**
 * The second balance pass (1.11): the rules that keep Germany fighting into 1945 and the smaller
 * fixes beside them. Each test sets up the moment on a September 1939 world, moved on to the date
 * the rule needs, and calls the rule itself, so that the rest of the history does not run.
 */
import { describe, expect, it } from 'vitest';
import { aiOrders } from '../src/sim/ai';
import { expeditionShare } from '../src/sim/aiForces';
import { CO_BELLIGERENT_ARMY } from '../src/sim/aiEconomy';
import { fightsToTheEnd, surrenders, UNCONDITIONAL } from '../src/sim/diplomacy';
import { fortressAttack } from '../src/sim/fortresses';
import { provinceByName, PROVINCES } from '../src/sim/map';
import { atlanticBoost, SUB_HUNT } from '../src/sim/navy';
import { BERLIN_GUARD, capitalGuard, guardPosts, WEST_WALL } from '../src/sim/operations';
import { SURRENDER_AT, SURRENDER_ALONE } from '../src/sim/pacific';
import { newGame } from '../src/sim/scenario';
import { dayOf, effectsOn, ITALY_FALL, italyChangesSides, VISTULA, vistula, VOLKSSTURM, volkssturm } from '../src/sim/story';
import type { World } from '../src/sim/types';
import { warKey } from '../src/sim/war';

const id = (name: string) => provinceByName(name).id;
let base: World | null = null;
/** A September 1939 world with no player, its clock moved on to `date`. */
const at = (date: string): World => {
  base ??= newGame({ mode: 'story', start: '1939', players: [], seed: 'balance11' });
  const w = structuredClone(base);
  w.day = dayOf(w.startDate, date);
  return w;
};
const war = (w: World, a: string, b: string) => {
  const k = warKey(a, b);
  if (!w.wars.includes(k)) w.wars.push(k);
};
const news = (w: World) => w.diplomacy.log.map((e) => e.text);

describe('Germany fights to the end (unconditional surrender)', () => {
  it('applies to a fascist Germany at war with Britain or America from Casablanca, January 1943', () => {
    const w = at('1942-12-01');
    war(w, 'Germany', 'United Kingdom');
    expect(fightsToTheEnd(w, 'Germany')).toBe(false);
    w.day = dayOf(w.startDate, '1943-02-01');
    expect(fightsToTheEnd(w, 'Germany')).toBe(true);
    expect(fightsToTheEnd(w, 'Italy')).toBe(false);
    w.economies.Germany.government = 'authoritarian';
    expect(fightsToTheEnd(w, 'Germany')).toBe(false);
  });

  it('no longer gives up the day Berlin falls with most of Germany still held', () => {
    const lose = (date: string) => {
      const w = at(date);
      war(w, 'Germany', 'Soviet Union');
      war(w, 'Germany', 'United Kingdom');
      // Berlin and the east of Germany: about 45% of its victory points.
      for (const name of ['Brandenburg', 'East Prussia', 'Silesia', 'Pomerania', 'Masuria', 'Neumark', 'Oppeln']) for (const p of PROVINCES.filter((q) => q.name === name)) w.controller[p.id] = 'Soviet Union';
      surrenders(w);
      return w.capitulated.includes('Germany');
    };
    expect(lose('1942-06-01')).toBe(true);
    expect(lose('1944-06-01')).toBe(false);
  });

  it('gives up once three quarters of its own land is lost with Berlin, and not before', () => {
    // Berlin first, then German provinces from the east until the enemy holds `share` of the victory points.
    const lose = (share: number) => {
      const w = at('1944-06-01');
      war(w, 'Germany', 'Soviet Union');
      war(w, 'Germany', 'United Kingdom');
      const home = PROVINCES.filter((p) => p.owner === 'Germany').sort((a, b) => Number(b.capital) - Number(a.capital) || b.centre[0] - a.centre[0]);
      const total = home.reduce((a, p) => a + p.victoryPoints, 0);
      let held = 0;
      for (const p of home) {
        if (held / total >= share) break;
        w.controller[p.id] = 'Soviet Union';
        held += p.victoryPoints;
      }
      surrenders(w);
      return w.capitulated.includes('Germany');
    };
    expect(UNCONDITIONAL.share).toBe(0.75);
    expect(lose(0.65)).toBe(false);
    expect(lose(0.8)).toBe(true);
  });
});

describe('Italy', () => {
  it('changes sides even when its government has already fallen in a crisis', () => {
    const w = at('1943-08-01');
    war(w, 'Italy', 'United Kingdom');
    w.economies.Italy.government = 'authoritarian';
    w.economies.Italy.governmentsFallen = 1;
    italyChangesSides(w);
    expect(w.story.fired).toContain('italy-fall');
    expect(effectsOn(w, 'Italy').some((x) => x.id === 'italy-fall')).toBe(true);
    // Six weeks later: the armistice, and only the Co-Belligerent Army is left.
    w.day += ITALY_FALL.days + 1;
    italyChangesSides(w);
    expect(w.story.fired).toContain('italy-armistice');
    expect(w.units.filter((u) => u.owner === 'Italy').length).toBeLessThanOrEqual(CO_BELLIGERENT_ARMY);
  });

  it('gets German divisions over the Alps when Mussolini falls (Operation Alaric)', () => {
    const w = at('1943-07-26');
    war(w, 'Italy', 'United Kingdom');
    war(w, 'Germany', 'United Kingdom');
    w.controller[id('Sicily')] = 'United Kingdom';
    const before = w.units.filter((u) => u.owner === 'Germany' && PROVINCES[u.at].owner === 'Italy').length;
    italyChangesSides(w);
    expect(news(w).some((t) => /dismisses Mussolini/.test(t))).toBe(true);
    const after = w.units.filter((u) => u.owner === 'Germany' && PROVINCES[u.at].owner === 'Italy').length;
    expect(after - before).toBe(ITALY_FALL.alaric);
    // And an AI Germany keeps a garrison there from now on.
    expect(guardPosts(w, 'Germany', 300).some((g) => g.provinces.includes(id('Lazio')))).toBe(true);
  });
});

describe('the defence of Berlin', () => {
  it('is a guard post in the capital once an enemy stands on German soil', () => {
    const w = at('1944-06-01');
    war(w, 'Germany', 'United Kingdom');
    war(w, 'Germany', 'Soviet Union');
    const berlin = PROVINCES.find((p) => p.capital && p.owner === 'Germany')!.id;
    expect(capitalGuard(w, 'Germany')).toEqual([]);
    w.controller[id('East Prussia')] = 'Soviet Union';
    expect(capitalGuard(w, 'Germany')).toEqual([berlin]);
    expect(guardPosts(w, 'Germany', 300).find((g) => g.provinces.includes(berlin))?.want).toBe(BERLIN_GUARD.divisions);
    expect(capitalGuard({ ...w, players: ['Germany'] }, 'Germany')).toEqual([]);
  });
});

describe('the Atlantic Wall', () => {
  it('is a guard post on the coast of the West from March 1942, larger from Directive 51', () => {
    const w = at('1942-04-01');
    war(w, 'Germany', 'United Kingdom');
    for (const name of WEST_WALL.coast) w.controller[id(name)] = 'Germany';
    const [wall] = guardPosts(w, 'Germany', 300);
    expect(wall.provinces).toContain(id('Normandy'));
    expect(wall.want).toBe(Math.floor(WEST_WALL.share * 300));
    w.day = dayOf(w.startDate, '1944-01-01');
    expect(guardPosts(w, 'Germany', 300)[0].want).toBe(Math.floor(WEST_WALL.reinforced.share * 300));
    // Not for a player's Germany, and not before the date.
    expect(guardPosts({ ...w, players: ['Germany'] }, 'Germany', 300)).toEqual([]);
    expect(guardPosts(at('1941-06-01'), 'Germany', 300)).toEqual([]);
  });

  it('gets divisions that no front needs', () => {
    const w = at('1942-04-01');
    // At war with Britain, and on land with Poland only: most of the army is free for the home reserve and the Wall.
    w.wars = [];
    war(w, 'Germany', 'United Kingdom');
    war(w, 'Germany', 'Poland');
    // Germany holds France and the Low Countries, as after June 1940.
    for (const p of PROVINCES) if (['France', 'Belgium', 'Netherlands', 'Luxembourg'].includes(p.owner) && p.centre[0] > -6 && p.centre[0] < 10 && p.centre[1] > 42) w.controller[p.id] = 'Germany';
    const wall = new Set(WEST_WALL.coast.map(id));
    const orders = aiOrders(w, 'Germany');
    const want = Math.floor(WEST_WALL.share * w.units.filter((u) => u.owner === 'Germany').length);
    expect(want).toBeGreaterThan(0);
    expect(orders.filter((o) => o.type === 'move' && wall.has(o.to)).length).toBe(want);
  });
});

describe('the Red Army on the Vistula', () => {
  it('waits for its supply lines once it reaches central Poland', () => {
    const w = at('1944-03-01');
    war(w, 'Germany', 'Soviet Union');
    vistula(w);
    expect(effectsOn(w, 'Soviet Union').some((x) => x.id === 'vistula')).toBe(false);
    w.controller[id('Warsaw')] = 'Soviet Union';
    vistula(w);
    const pause = effectsOn(w, 'Soviet Union').find((x) => x.id === 'vistula')!;
    expect(pause.attack).toBe(VISTULA.attack);
    expect(pause.until).toBe(w.day + VISTULA.days);
  });
});

describe('the Volkssturm', () => {
  it('is raised in the threatened provinces once an enemy stands on German soil', () => {
    const w = at('1944-10-01');
    war(w, 'Germany', 'Soviet Union');
    const count = () => w.units.filter((u) => u.owner === 'Germany').length;
    const before = count();
    volkssturm(w);
    expect(count()).toBe(before);
    w.controller[id('East Prussia')] = 'Soviet Union';
    volkssturm(w);
    expect(count()).toBe(before + VOLKSSTURM.batch);
    expect(w.story.volkssturm).toBe(VOLKSSTURM.batch);
    expect(news(w).some((t) => /Volkssturm/.test(t))).toBe(true);
    const raised = w.units.slice(-VOLKSSTURM.batch);
    for (const u of raised) {
      expect(u.strength).toBe(VOLKSSTURM.strength);
      expect(PROVINCES[u.at].neighbours).toContain(id('East Prussia'));
    }
  });
});

describe('the smaller fixes', () => {
  it('the Battle of the Atlantic turns in the spring of 1943', () => {
    const w = at('1943-01-01');
    expect(atlanticBoost(w, 'United Kingdom')).toBe(1);
    w.day = dayOf(w.startDate, '1943-06-01');
    expect(atlanticBoost(w, 'United Kingdom')).toBeGreaterThan(1);
    expect(atlanticBoost(w, 'Germany')).toBe(1);
    expect(atlanticBoost({ ...w, mode: 'freeForAll' }, 'United Kingdom')).toBe(1);
    expect(SUB_HUNT).toBeLessThan(0.004);
  });

  it('Japan waits for the Soviet Union, or an invasion of the home islands', () => {
    // Four outer islands, empty oil tanks and Germany beaten are 6 points: not enough on their own.
    expect(SURRENDER_ALONE).toBeGreaterThan(6);
    expect(SURRENDER_AT).toBeLessThanOrEqual(3);
  });

  it('Germany sends only a small share of its army to fronts overseas', () => {
    expect(expeditionShare('Germany')).toBeLessThan(expeditionShare('United Kingdom'));
  });

  it('the fortress cities of 1944 and 1945 slow their attackers', () => {
    for (const name of ['East Prussia', 'Silesia', 'Budapest', 'Brandenburg']) expect(fortressAttack(id(name)), name).toBeLessThan(1);
  });
});
