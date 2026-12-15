/**
 * A simple finance minister for AI countries.
 *
 * Every day it forms new divisions from finished equipment. On the first of each month it
 * also reviews taxes, rationing, conscription, the production lines, construction, research
 * and the national plan. It
 * follows a few plain rules and looks only at its own country's books. Stage F replaces it
 * with a fuller AI.
 *
 * How hard a country arms in peacetime depends on its government: the dictatorships of the
 * 1930s accepted large deficits to rearm, the democracies did not until war was close (in the
 * game: until world tension reaches 50).
 */
import { cannotRaiseWing } from './air';
import { aiLendLeaseOrder, US } from './america';
import { ATLANTIC } from './countries';
import { BUILDERS_PER_PROJECT, cannotRaise, CUSTOMS_STATE, conscriptionBlocked, CONSCRIPTION, economyView, factorySite, FORCE_UPKEEP, LINE_KINDS, MEN_PER_DIVISION, monthEnds, payLevel, PLANE_KINDS, tallies, TAX_MIN, UNIT_TYPES, UPKEEP, WAR_UPKEEP, type Tally } from './economy';
import { isMajor, MAJORS } from './diplomacy';
import { afar, PROVINCES } from './map';
import { HOME_ZONES } from './sea';
import { supplyCapacity } from './supply';
import { atWar, enemiesOf, realEnemiesOf, warKey } from './war';
import { cannotStartPlan, plansFor } from './plans';
import { cannotResearch, TECHS, yearAt, type Branch, type Tech } from './research';
import type { Government, LineKind, Order, UnitType, World } from './types';
import { modsOf } from './mods';
import { isHuman } from './players';

/** The deficit a government accepts in peacetime, as a share of output. */
const PEACE_DEFICIT: Record<Government, number> = { democracy: 0.02, authoritarian: 0.03, fascist: 0.1, communist: 0.08 };
/** Once world tension reaches this, every government accepts at least the second number as its peacetime deficit and builds arms factories. */
const ALARM_TENSION = 50;
const ALARM_DEFICIT = 0.06;
const WAR_DEFICIT = 0.1;
/** At war it keeps forming divisions until the deficit reaches this share of output. */
const WAR_ARMY_DEFICIT = 0.2;
/**
 * A command economy fighting on its own soil forms divisions until the deficit reaches
 * TOTAL_WAR_DEFICIT of output, far beyond what any other government accepts: the state takes
 * what it needs, and the people pay in hunger and rising prices rather than in taxes (the
 * Soviet Union from 1941). Beyond that, printing money would ruin the economy that feeds the army.
 */
const TOTAL_WAR_DEFICIT = 0.35;
const totalWar = (w: World, country: string, t: Tally): boolean =>
  w.economies[country]?.government === 'communist' &&
  t.homeLost >= TOTAL_WAR_LOST &&
  // ...but only up to what its land can feed: beyond that, new divisions would only starve in the crowd.
  w.units.filter((u) => u.owner === country && !afar(country, u.at)).length < TOTAL_WAR_FEED * PROVINCES.reduce((a, p) => a + (w.controller[p.id] === country ? supplyCapacity(p.id) : 0), 0);
/** Share of the supply capacity of its land (supply.ts) up to which a country at total war forms divisions. */
const TOTAL_WAR_FEED = 0.9;
/** Share of its home victory points in enemy hands that makes a war one for survival: a border province or two is not enough. */
const TOTAL_WAR_LOST = 0.05;
/**
 * A finance minister who sees prices running away stops adding to the bill: above
 * CAREFUL_INFLATION a year the deficit it accepts for new divisions shrinks, and at
 * RECKLESS_INFLATION it forms no more at all.
 */
const CAREFUL_INFLATION = 15;
const RECKLESS_INFLATION = 50;
const PEACE_TAX_MAX = 0.35;
/** Share of the men it would take to bring its divisions back to full strength that a country keeps for refits before it raises new divisions. */
export const REFIT_FIRST = 0.5;
/** Average strength of the army, per cent, at which refits start to come first, and at which they fully do. */
export const REFIT_FROM: [number, number] = [85, 75];
/** The conscription law a country at peace moves to once the great powers are at war with each other. */
export const ARMED_NEUTRALITY = 2;
/**
 * The widest conscription law an AI America or Dominion brings in, in Story mode (1.9). Only
 * volunteers were sent overseas from Australia and South Africa until late in the war, and in
 * Canada conscription for service abroad nearly broke the country in 1944. America's army was
 * raised by the Selective Service Act alone, and most of its men went to the navy, the air forces
 * and the Pacific, which is not on the map yet.
 */
export const STORY_LAW_CAP: Record<string, number> = { 'United States': 1, Canada: 1, Australia: 1, 'New Zealand': 1, 'South Africa': 0 };
/** Days a war must last before the AI widens conscription for it (unless the enemy is on its soil). */
const LONG_WAR = 90;
const WAR_TAX_MAX = 0.45;
/** The mix of military factories the army aims for: mostly infantry, some guns, some tanks. */
const ARMY_MIX: Record<UnitType, number> = { infantry: 0.6, armour: 0.2, artillery: 0.2, airborne: 0 };
/** Share of military factories building warships, for the countries with a navy to speak of. Britain builds escorts, Germany submarines. */
const NAVY_MIX: Record<string, Partial<Record<LineKind, number>>> = {
  'United Kingdom': { escort: 0.05, capital: 0.02 },
  // 1.11: was 0.03. Germany commissioned about 200 U-boats a year in 1941 to 1943.
  Germany: { submarine: 0.04 },
  Italy: { escort: 0.02, submarine: 0.01 },
  France: { escort: 0.02, capital: 0.01 },
  'Soviet Union': { submarine: 0.02, escort: 0.01 },
  // 1.9: the United States built escorts for the Atlantic and Lend-Lease; Canada's corvettes guarded a large part of the convoys.
  // 1.10: and the carriers of the Pacific war, 17 large and 9 light ones from 1942 to 1945 (besides scores of small escort carriers).
  'United States': { escort: 0.04, capital: 0.01, carrier: 0.05 },
  // 1.10: Japan put a third of its arms spending into the navy, carriers above all.
  Japan: { carrier: 0.05, capital: 0.01, escort: 0.03, submarine: 0.01 },
  Canada: { escort: 0.08 },
};
/** Share of military factories building [fighters, bombers]. Germany built the biggest air force of the late 1930s; Britain put fighters first. */
const AIR_MIX: Record<string, [number, number]> = { Germany: [0.05, 0.04], 'United Kingdom': [0.06, 0.03], 'Soviet Union': [0.05, 0.03], France: [0.05, 0.03], Italy: [0.05, 0.03], Poland: [0.05, 0.02], 'United States': [0.07, 0.06] };
/**
 * The great powers that built paratroopers: the Soviet Union first, then Germany, Italy and
 * Britain. Once they know Airborne forces they put this share of the army's factories on them.
 */
export const AIRBORNE_POWERS = ['Germany', 'Soviet Union', 'Italy', 'United Kingdom'];
export const AIRBORNE_SHARE = 0.04;
/** The mix of military factories a country aims for: aircraft and ships first, the army shares the rest. `airborne`: it can build paratroopers. */
export function lineMix(country: string, airborne = false): Record<LineKind, number> {
  const mix = Object.fromEntries(LINE_KINDS.map((k) => [k, 0])) as Record<LineKind, number>;
  [mix.fighter, mix.bomber] = AIR_MIX[country] ?? [0.05, 0];
  Object.assign(mix, NAVY_MIX[country]);
  const army = 1 - LINE_KINDS.reduce((a, k) => a + mix[k], 0);
  const paras = airborne && AIRBORNE_POWERS.includes(country) ? AIRBORNE_SHARE : 0;
  for (const k of UNIT_TYPES) mix[k] = army * (k === 'airborne' ? paras : ARMY_MIX[k] * (1 - paras));
  return mix;
}
/** Which research branch comes first when two technologies are equally due. Countries that are arming put weapons first. */
const BRANCH_ORDER: Record<'arming' | 'civil', Branch[]> = { arming: ['infantry', 'armour', 'air', 'navy', 'industry', 'society'], civil: ['industry', 'society', 'air', 'infantry', 'navy', 'armour'] };
/** General plans in the order each kind of country takes them up, after its own real programmes. */
const PLAN_ORDER: Record<'arming' | 'civil' | 'war', string[]> = {
  arming: ['rearmament', 'staff', 'forts', 'reserve', 'training', 'industry', 'civil-defence', 'tax-reform', 'export-drive', 'public-works', 'sound-money'],
  civil: ['industry', 'public-works', 'tax-reform', 'export-drive', 'sound-money', 'forts', 'civil-defence', 'rearmament', 'staff', 'training', 'reserve'],
  war: ['war-economy', 'rearmament', 'reserve', 'forts', 'training', 'staff', 'civil-defence', 'tax-reform', 'industry'],
};

/** Inflation, in % a year, at which a desperate government (CUSTOMS_STATE) starts to raise fewer divisions, and stops. */
export const DESPERATE_INFLATION: [number, number] = [150, 400];
/** Divisions Italy keeps after it changes sides (the Italian Co-Belligerent Army: about six division-sized combat groups). */
export const CO_BELLIGERENT_ARMY = 8;

export function aiEconomyOrders(w: World, country: string, tally?: Tally): Order[] {
  const e = w.economies[country];
  if (!e || w.capitulated.includes(country)) return [];
  const t = tally ?? tallies(w).get(country);
  if (!t) return [];
  const v = economyView(w, country, t);
  const government = e.government;
  const orders: Order[] = [];
  // When Europe looks close to war, even the cautious governments start to rearm.
  const alarmed = w.diplomacy.tension >= ALARM_TENSION;
  const peaceDeficit = Math.max(PEACE_DEFICIT[government], alarmed ? ALARM_DEFICIT : 0);
  const limit = (v.atWar ? WAR_DEFICIT : peaceDeficit) * v.nominalGDP;

  // New divisions, as long as there are men for them and money to keep them.
  const total = v.atWar && totalWar(w, country, t);
  // A government that has lost its ports and its taxes with them (economy.ts CUSTOMS_STATE) keeps raising divisions whatever
  // it does to prices, as China's did: it had nothing else to fight with.
  // Even then there is a limit: once prices rise faster than DESPERATE_INFLATION[0]% a year it raises fewer, and none past [1].
  const desperate = !!CUSTOMS_STATE[country] && v.atWar && t.homeLost > 0;
  const [careful, reckless] = desperate ? DESPERATE_INFLATION : [CAREFUL_INFLATION, RECKLESS_INFLATION];
  const prudence = Math.max(0, Math.min(1, 1 - (e.inflation - careful) / (reckless - careful)));
  const armyLimit = (total ? TOTAL_WAR_DEFICIT : v.atWar ? WAR_ARMY_DEFICIT : peaceDeficit) * v.nominalGDP * prudence;
  // The divisions already in the field come first: new ones are raised only from men their refits
  // do not need (REFIT_FIRST of what it would take to bring every division back to full strength).
  // Without this a country at war put every recruit into new divisions while the old ones bled
  // away: Germany went from 320 divisions at 97% in 1941 to 380 at 40% in 1943.
  // It starts once the army's average strength falls below REFIT_FROM[0] and is in full force at REFIT_FROM[1],
  // and only while no enemy holds any of its home victory points.
  let refit = 0;
  let strength = 0;
  let count = 0;
  // The Soviet Far East army (1.8) is not part of the army that fights in Europe.
  for (const u of w.units) if (u.owner === country && !afar(country, u.at)) (refit += ((100 - u.strength) / 100) * MEN_PER_DIVISION), (strength += u.strength), count++;
  // A country fighting for its own soil raises every division it can instead, as the Soviet Union did in 1941.
  const worn = count && t.homeLost === 0 ? Math.max(0, Math.min(1, (REFIT_FROM[0] - strength / count) / (REFIT_FROM[0] - REFIT_FROM[1]))) : 0;
  let manpower = e.manpower - REFIT_FIRST * worn * refit;
  let balance = v.budget.balance;
  // Italy after the armistice (story.ts) fights on with a small army beside the Allies, as the real
  // co-belligerent army did. Before 1.6 it raised 100 to 150 new divisions within months and marched
  // them into Austria, and Germany fell months early.
  let room = country === 'Italy' && w.story.fired.includes('italy-armistice') ? CO_BELLIGERENT_ARMY - count : Infinity;
  // Paratroopers first: there are only ever a few, and their equipment would wait for men otherwise.
  for (const k of [...UNIT_TYPES].sort((a, b) => Number(b === 'airborne') - Number(a === 'airborne'))) {
    for (let stock = e.stock[k]; stock >= 1 && room >= 1 && manpower >= MEN_PER_DIVISION && !cannotRaise(e, k); stock--, room--) {
      const upkeep = UPKEEP[k] * (v.atWar ? WAR_UPKEEP : 1) * payLevel(country) * (e.priceLevel / 100);
      if (balance - upkeep < -armyLimit) break;
      orders.push({ type: 'raise', country, unit: k });
      manpower -= MEN_PER_DIVISION;
      balance -= upkeep;
    }
  }

  // New wings from finished aircraft, once the wings it has are up to strength (spares go to them first).
  for (const k of PLANE_KINDS) {
    if (cannotRaiseWing(e, k) || manpower < MEN_PER_DIVISION || w.wings.some((x) => x.owner === country && x.type === k && x.strength < 60)) continue;
    const upkeep = FORCE_UPKEEP[k] * (v.atWar ? WAR_UPKEEP : 1) * payLevel(country) * (e.priceLevel / 100);
    if (balance - upkeep < -armyLimit) continue;
    orders.push({ type: 'raiseWing', country, plane: k });
    balance -= upkeep;
  }

  if (!monthEnds(w.startDate, w.day - 1)) return orders; // the rest only on the first of the month

  // Taxes: up when the deficit is over the limit, down when there is a surplus.
  const max = v.atWar ? WAR_TAX_MAX : PEACE_TAX_MAX;
  if (v.budget.balance < -limit && e.taxRate < max) orders.push({ type: 'setTax', country, rate: Math.min(max, e.taxRate + 0.02) });
  else if (v.budget.balance > 0.01 * v.nominalGDP && e.taxRate > Math.max(TAX_MIN, 0.15)) orders.push({ type: 'setTax', country, rate: e.taxRate - 0.01 });

  // Rationing when the shops are emptying or prices are running away; lifted once things are calm.
  // A war against a great power means rationing from the start, as in every warring country after 1939.
  const greatWar = realEnemiesOf(w, country).some(isMajor);
  if (!e.rationing && (v.shortage > 0.1 || (v.atWar && (e.inflation > 15 || greatWar)))) orders.push({ type: 'setRationing', country, on: true });
  else if (e.rationing && !v.atWar && v.shortage === 0 && e.inflation < 5) orders.push({ type: 'setRationing', country, on: false });

  // Call up more men when the pool runs dry in wartime.
  // It looks ahead (equipment waiting in the depots for men to use it is a reason too), but it
  // waits until most of the last call-up has reported before it widens the law again.
  const waiting = UNIT_TYPES.reduce((a, k) => a + Math.floor(e.stock[k]), 0);
  // A short war is not worth a call-up. A serious one is: against a great power still standing,
  // one that has lasted LONG_WAR days, or one fought on its own soil.
  const standing = (x: string) => {
    const home = PROVINCES.filter((p) => p.owner === x);
    return home.filter((p) => w.controller[p.id] === x).length >= 0.7 * home.length;
  };
  const invaded = PROVINCES.some((p) => w.owner[p.id] === country && w.controller[p.id] !== country && atWar(w, country, w.controller[p.id]));
  const longWar = invaded || realEnemiesOf(w, country).some((x) => (isMajor(x) && standing(x)) || w.day - (w.diplomacy.warStart[warKey(country, x)] ?? w.day) >= LONG_WAR);
  // Armed neutrality: once the great powers are at war with each other, a country at peace
  // calls up its reserves too, as Belgium, the Netherlands, Switzerland, Sweden and Norway did in
  // September 1939.
  const greatPowersAtWar = [...MAJORS].some((x) => enemiesOf(w, x).some(isMajor));
  // Not America or the Dominions in Story mode (1.9): their call-ups came on their own real dates (america.ts).
  const ownDates = w.mode === 'story' && ATLANTIC.includes(country);
  if (!v.atWar && greatPowersAtWar && !ownDates && e.conscription < ARMED_NEUTRALITY && !conscriptionBlocked(e, country, e.conscription + 1)) orders.push({ type: 'setConscription', country, level: e.conscription + 1 });
  else if (v.atWar && longWar && e.conscription < (ownDates ? STORY_LAW_CAP[country] ?? 1 : CONSCRIPTION.length) && e.manpower + (e.callUp ?? 0) < Math.max(3, waiting) * MEN_PER_DIVISION && (e.callUp ?? 0) < 0.1 * v.manpowerCap && e.conscription < CONSCRIPTION.length - 2 && !conscriptionBlocked(e, country, e.conscription + 1)) orders.push({ type: 'setConscription', country, level: e.conscription + 1 });

  // Put idle military factories to work on whichever line is furthest below the mix.
  // It also moves one factory a month from the line furthest above the mix to one well below it.
  {
    const total = v.milUsed + v.milFree;
    const mix = lineMix(country, modsOf(e).airborne > 0);
    // Lines it does not want at all (paratroopers before it can build them) are left out.
    const kinds = LINE_KINDS.filter((k) => k !== 'airborne' || mix.airborne > 0 || e.lines.airborne.factories > 0);
    const lines = Object.fromEntries(LINE_KINDS.map((k) => [k, e.lines[k].factories])) as Record<LineKind, number>;
    const over = (k: LineKind) => lines[k] - mix[k] * total;
    const least = () => kinds.reduce((a, b) => (over(b) < over(a) ? b : a));
    for (let n = v.milFree; n > 0; n--) lines[least()]++;
    const most = kinds.reduce((a, b) => (over(b) > over(a) ? b : a));
    if (over(most) >= 0.5 && over(least()) <= -0.5 && lines[most] > 0) {
      lines[most]--;
      lines[least()]++;
    }
    // Shrinking lines first, so that the factories are free for the growing ones.
    for (const k of [...LINE_KINDS].sort((a, b) => lines[a] - e.lines[a].factories - (lines[b] - e.lines[b].factories))) if (lines[k] !== e.lines[k].factories) orders.push({ type: 'setLine', country, unit: k, factories: lines[k] });
  }

  // Construction: arms factories for countries arming or fighting, civilian ones otherwise.
  const arming = v.atWar || alarmed || government === 'fascist' || government === 'communist';
  const builders = Math.max(v.civ >= 2 ? 1 : 0, Math.round((arming ? 0.25 : 0.15) * v.civ));
  if (builders !== e.constructionFactories) orders.push({ type: 'setConstruction', country, factories: builders });
  // Enough projects for every builder (five work on each).
  // At war new arms factories are part of the war effort, so they go ahead within the army's deficit limit.
  if (builders > 0 && e.construction.length < Math.ceil(builders / BUILDERS_PER_PROJECT) && v.budget.balance > -(v.atWar ? armyLimit : limit)) {
    // Spread over the home provinces, away from the front (factorySite), as real industry was.
    const planned = e.construction.map((c) => c.province);
    for (let n = e.construction.length; n < Math.ceil(builders / BUILDERS_PER_PROJECT); n++) {
      const at = factorySite(w, country, planned);
      if (at === null) break;
      planned.push(at);
      orders.push({ type: 'build', country, kind: arming ? 'mil' : 'civ', province: at });
    }
  }

  // Research: idle teams take the technology that is most due, weapons first for arming countries.
  const year = yearAt(w.startDate, w.day);
  const style = arming ? 'arming' : 'civil';
  const busy = new Set(e.research.slots.filter((x): x is string => !!x));
  // A country without a coast has no use for naval research.
  const coastal = (HOME_ZONES[country] ?? []).length > 0;
  // Only the powers that really built paratroopers research them, after the other technologies of the year.
  const due = (x: Tech) => x.year + (x.id === 'para' ? 0.5 : 0);
  const open = TECHS.filter((x) => !busy.has(x.id) && !cannotResearch(e.research, x) && (coastal || x.branch !== 'navy') && (x.id !== 'para' || AIRBORNE_POWERS.includes(country))).sort((a, b) => due(a) - due(b) || BRANCH_ORDER[style].indexOf(a.branch) - BRANCH_ORDER[style].indexOf(b.branch));
  e.research.slots.forEach((id, slot) => {
    const next = id ? undefined : open.shift();
    if (next) orders.push({ type: 'setResearch', country, slot, tech: next.id });
  });

  // National plan: its own real programmes first, then the general ones, while the budget can carry the cost.
  if (!e.plan.active && v.budget.balance > -limit) {
    const general = PLAN_ORDER[v.atWar ? 'war' : style];
    const next = plansFor(country)
      .filter((p) => (p.country || general.includes(p.id)) && !cannotStartPlan(e.plan, p, country, year, v.atWar))
      .sort((a, b) => (a.country ? -1 : general.indexOf(a.id)) - (b.country ? -1 : general.indexOf(b.id)))
      .find((p) => v.budget.balance - p.cost * v.nominalGDP > -limit * 1.5);
    if (next) orders.push({ type: 'startPlan', country, plan: next.id });
  }

  // Lend-Lease (1.9): the share of its arms America sets aside for its friends (america.ts).
  if (country === US) {
    const o = aiLendLeaseOrder(w, v.lineRate);
    if (o) orders.push(o);
  }
  return orders;
}

/** The economic orders of every country the AI leads today. */
export function allAiEconomyOrders(w: World): Order[] {
  const all = tallies(w);
  const out: Order[] = [];
  for (const name in w.economies) if (!isHuman(w, name) && !w.asleep?.includes(name)) out.push(...aiEconomyOrders(w, name, all.get(name)));
  return out;
}
