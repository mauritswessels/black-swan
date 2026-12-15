/**
 * The economy: factories, manpower, production and paying for the war.
 *
 * Every country has civilian factories (they make consumer goods, or build more factories) and
 * military factories (they make the equipment divisions need). Factories stand in provinces, so
 * losing land loses industry. Every day each country collects taxes and pays its bills; any
 * shortfall is covered by selling bonds or by printing money. Once a month the game works out
 * inflation, stability and war support from what happened.
 *
 * The same record holds the home front (stability and war support), research (research.ts) and
 * national plans (plans.ts). What research and plans change is added up in mods.ts and read
 * here as `mods`.
 *
 * The rules are written out in plain words in MODEL.md. All the numbers are constants at the
 * top of this file. Nothing here is random.
 */
import { COUNTRIES } from './countries';
import { beyond, EUROPEAN, OUTPOST, PROVINCES } from './map';
import { COAST, seaDependence, SHIP_KINDS } from './sea';
import { modsOf, type Mods } from './mods';
import { cannotStartPlan, emptyPlan, planById, type Plan } from './plans';
import { cannotResearch, emptyResearch, researchSlots, runResearch, techById, yearAt } from './research';
import type { Economy, FactoryKind, Province, Government, InflationCauses, LineKind, MonthRecord, Order, PlaneKind, ShipKind, Unit, UnitType, World } from './types';
import { linkedProvinces, supplyCapacity } from './supply';
import { enemiesOf, realEnemiesOf, warKey } from './war';

export const UNIT_TYPES: UnitType[] = ['infantry', 'armour', 'artillery', 'airborne'];
/** The kinds of division a country starts with, in the order of `startArmy` (countries.ts). Nobody had paratroopers in 1936. */
export const START_TYPES: UnitType[] = ['infantry', 'armour', 'artillery'];
export const PLANE_KINDS: PlaneKind[] = ['fighter', 'bomber'];
/** Everything a production line can make, in the order the Production panel lists it. */
export const LINE_KINDS: LineKind[] = [...UNIT_TYPES, ...PLANE_KINDS, ...SHIP_KINDS];
/** What a wing or a ship costs to keep each month, in millions at 1936 prices (three times that at war, like the army). */
export const FORCE_UPKEEP: Record<PlaneKind | ShipKind, number> = { fighter: 0.12, bomber: 0.15, capital: 0.08, escort: 0.02, submarine: 0.02, carrier: 0.1 };
/** How much of a sea-trading country's consumer goods are lost when all its imports are sunk. */
export const BLOCKADE_GOODS = 0.5;

// ---------- the numbers ----------

/** Output of one working factory a month, in millions at 1936 prices. */
export const OUTPUT_PER_FACTORY = 10;
/** Share of output the state spends on everything that is not the war: schools, pensions, officials. */
export const GOVERNMENT_SHARE = 0.12;
/** Monthly cost of running one military factory, or one civilian factory on construction. */
export const FACTORY_COST = 2;
/** Monthly cost of a division at peace. At war it costs WAR_UPKEEP times as much (ammunition, fuel, losses). */
export const UPKEEP: Record<UnitType, number> = { infantry: 0.3, armour: 0.6, artillery: 0.45, airborne: 0.5 };
export const WAR_UPKEEP = 3;
/**
 * A soldier's pay, food and clothing cost about what a worker earns, so a poorer country keeps a
 * division for less: that is how the Soviet Union fed the biggest army in Europe on a smaller
 * economy than Germany's. Fuel, ammunition and spare parts cost the same everywhere. So each
 * country pays this share of the upkeep above:
 *
 *   pay level = 0.4 + 0.6 x (factories per head / PAY_REFERENCE), between 0.5 and 1.2
 *
 * PAY_REFERENCE is about the level of France and Germany in 1936, so they pay the full figure,
 * Britain about a tenth more, Italy about four fifths and the Soviet Union about two thirds.
 *
 * The armies of China (1.8) are the exception (POOR_ARMIES): a Chinese division had a fraction of
 * a European division's guns and ammunition, its soldiers were paid a pittance, and it was fed
 * from the land it stood on, so it cost far less to keep.
 */
export const PAY_FIXED = 0.4;
export const PAY_REFERENCE = 0.7;
export const POOR_ARMIES: Readonly<Record<string, number>> = { China: 0.3, 'Chinese Communists': 0.3 };
export const PAY_LEVEL: Readonly<Record<string, number>> = Object.fromEntries(
  COUNTRIES.map((c) => [c.name, POOR_ARMIES[c.name] ?? Math.round(100 * Math.max(0.5, Math.min(1.2, PAY_FIXED + ((1 - PAY_FIXED) * ((c.industry.civ + c.industry.mil) / c.industry.population)) / PAY_REFERENCE))) / 100]),
);
export const payLevel = (country: string): number => PAY_LEVEL[country] ?? 1;

/** Factory-days of work to equip one division. */
export const KIT_COST: Record<LineKind, number> = { infantry: 120, armour: 300, artillery: 180, airborne: 220, fighter: 80, bomber: 120, capital: 800, escort: 160, submarine: 130, carrier: 700 };
/** Days to train a new division once its equipment and men are ready. */
export const TRAINING_DAYS: Record<UnitType, number> = { infantry: 30, armour: 60, artillery: 40, airborne: 75 };
/** A new division arrives with this much organisation: it needs a few weeks to shake down. */
export const NEW_DIVISION_ORGANISATION = 40;
/**
 * Thousands of men a division takes from the manpower pool: about 15,000 in the division itself,
 * and its share of everything behind the front that keeps it fighting (supply columns, staffs,
 * depots, training camps, anti-aircraft guns, hospitals). In 1941 the German army had about
 * 25,000 men in uniform for every division it put in the field.
 */
export const MEN_PER_DIVISION = 25;
/** Strength a resting, supplied division can regain a day, if there is equipment and manpower for it. */
export const REINFORCE_PER_DAY = 0.5;

/** A new production line works at half speed and gains 0.25 points a day, reaching full speed after 200 days. */
export const LINE_START = 0.5;
export const LINE_GAIN = 0.0025;

/** Factory-days of work to build a factory, and how many civilian factories can work on one at once. */
export const BUILD_COST: Record<FactoryKind, number> = { civ: 540, mil: 360 };
export const BUILDERS_PER_PROJECT = 5;

/** Share of a foreign province's factories, and of its steel and oil, that an occupier gets. */
export const OCCUPIED_FACTORIES = 0.3;
export const OCCUPIED_RESOURCES = 0.5;

/** Share of civilian factories that must make consumer goods to keep the shops full. */
export const GOODS_NEED = 0.7;
/** Rationing cuts what people may buy by a quarter. */
export const RATIONING_NEED = 0.75;
/** Rationing and price controls feed a black market that pays no tax. */
export const BLACK_MARKET_TAX_LOSS = 0.05;

/** World prices of steel and oil, per unit a month. Exports earn half the price. */
export const PRICE = { steel: 1.5, oil: 2.5 };
export const EXPORT_SHARE = 0.5;
/** Oil a month for each armoured division in the field (an armour line needs one per factory). */
export const OIL_PER_ARMOUR_DIVISION = 0.5;

/** Stability lost for each point of tax above 25%, and output lost for each point above 30%. */
export const TAX_STABILITY = 1.2;
export const TAX_DRAG = 0.5;
export const TAX_MIN = 0.1;
export const TAX_MAX = 0.6;

/**
 * Each year about 0.6% of a country's people (the young men turning 18 and fit to serve) come of
 * age. Under mass mobilisation (10%) that adds 6% of the law's total a year; the same share
 * applies under every law.
 */
export const YOUTH = 0.06;
/**
 * A wider conscription law does not put every man in uniform overnight. Trained reservists
 * (RESERVISTS of the extra men) report at once; the call-up papers for the rest go out class by
 * class, and each month this share of the men still to be called up joins the pool (about two
 * thirds within six months, nine in ten within a year).
 */
export const CALL_UP_RATE = 1 / 6;
/** Share of the men a wider law calls up who are trained reservists and report at once. */
export const RESERVISTS = 0.4;
/** Share of the people of annexed land that count for manpower (Austrians and Sudeten Germans served; Czechs and Poles were not called up). */
export const ANNEXED_PEOPLE = 0.5;
/** Conscription laws: the share of the population that can serve, and what it does to factory output. */
export const CONSCRIPTION: { name: string; share: number; output: number }[] = [
  { name: 'Volunteers only', share: 0.015, output: 1 },
  { name: 'Limited conscription', share: 0.025, output: 1 },
  { name: 'Extensive conscription', share: 0.05, output: 0.95 },
  { name: 'Mass mobilisation', share: 0.1, output: 0.88 },
  { name: 'Every adult serves', share: 0.15, output: 0.78 },
];

/** The real interest rate lenders want from a safe borrower, per cent a year. */
export const BASE_REAL_RATE = 3;
/** Debt at the start, as a share of a year's output. */
export const START_DEBT = 0.5;
/** Money in circulation at the start, as a share of a year's output. */
export const START_MONEY = 0.5;
/** Bonds the public will buy in a month, as a share of a month's output, when confidence is full. */
export const BOND_APPETITE = 0.25;
/**
 * Forced saving. In wartime, with rationing, people earn more than the shops are allowed to sell
 * them, so the money piles up in savings banks, and the banks lend it to the state. This is how
 * Germany, Britain and the Soviet Union borrowed so much without runaway prices. It adds this
 * share of a month's output to the bonds that sell, whatever lenders think of the debt, until
 * inflation passes FORCED_SAVING_GONE_AT: then people would rather buy anything than hold money.
 */
export const FORCED_SAVING = 0.12;
/**
 * State loans in a command economy at war are not a choice: a share of every wage is paid in
 * bonds (the Soviet war loans of 1942 to 1945). Bonds sell at least at this share of full
 * confidence, however high the debt or prices.
 */
export const COMPULSORY_LOANS = 0.6;
/**
 * In wartime, with rationing and price controls, governments also fixed what they paid on new
 * bonds (Britain fought a "three per cent war"; the Soviet war loans paid less). With prices
 * rising faster than that, the real return r = i - pi is negative: savers pay for the war too.
 */
export const WAR_RATE_CAP = 4;
export const FORCED_SAVING_FROM = 30;
export const FORCED_SAVING_GONE_AT = 100;
/** Money the banks create anyway each year, in per cent. With no printing this gives 2% inflation. */
export const BANK_CREDIT = 2;
/** Where stability settles when nothing is wrong. */
export const STABILITY_BASE = 75;
/** Points of inflation added each month by empty shops (at a 100% shortage). */
export const SHORTAGE_PUSH = 8;

// ---------- the home front ----------

/** Where war support rests in peacetime, by kind of government. In 1936 the democracies wanted no more wars. */
export const WAR_SUPPORT_BASE: Record<Government, number> = { democracy: 35, authoritarian: 45, fascist: 55, communist: 50 };
/** Being attacked rallies people. Starting a war does not, least of all in a democracy. */
export const ATTACKED_SUPPORT = 30;
export const AGGRESSOR_SUPPORT: Record<Government, number> = { democracy: -10, authoritarian: -5, fascist: 0, communist: 0 };
/** War support lost when every home victory point is in enemy hands (it scales with the share lost). */
export const HOME_LOST_SUPPORT = 60;
/** A war elsewhere worries people: points for each other country at war (up to the cap), and for a war on the border. */
export const ALARM_PER_COUNTRY = 2;
/**
 * American opinion (1.9, Story mode): in peacetime most Americans wanted no part in Europe's wars
 * (isolation pulls war support down); Pearl Harbor united the country; U-boat attacks on American
 * ships in the autumn of 1941 angered it.
 */
export const AMERICAN_OPINION = { isolation: 20, pearlHarbor: 35, shootOnSight: 5 };
export const ALARM_MAX = 10;
export const ALARM_NEIGHBOUR = 8;
/** Points of war support in peacetime for each point of world tension (see diplomacy.ts). */
export const TENSION_SUPPORT = 0.2;
/** The public's mood moves this much with each battle won or lost, within these limits. */
export const MOOD_PER_BATTLE = 2;
export const MOOD_MAX = 15;
export const WEARINESS_MAX = 20;
/** War support each conscription law needs before it can be brought in. Dictatorships ask less of public opinion. */
export const CONSCRIPTION_SUPPORT = [0, 0, 30, 55, 75];
export const SUPPORT_LENIENCY: Record<Government, number> = { democracy: 0, authoritarian: 10, fascist: 20, communist: 20 };
/** At war, people accept this many more points of tax before stability falls, at full war support. */
export const WAR_TAX_TOLERANCE = 0.15;
/** At war, below this war support stability and the army's recovery suffer; above UNITED stability gains. */
export const UNWANTED_WAR = 40;
export const UNITED = 70;
/** Stability lost on declaring war, for each point war support is below 50. */
export const DECLARATION_COST: Record<Government, number> = { democracy: 0.4, authoritarian: 0.2, fascist: 0.1, communist: 0.1 };
/** A government falls after this many months in a row with stability below CRISIS_STABILITY. */
export const CRISIS_STABILITY = 20;
export const CRISIS_MONTHS = 3;
/**
 * The kind of government that takes over when one falls. A democracy in crisis gives way to an
 * emergency government that rules by decree; a dictatorship that falls is replaced by a
 * provisional government (authoritarian), and an authoritarian one by an elected government.
 */
export const AFTER_A_FALL: Record<Government, Government> = { democracy: 'authoritarian', authoritarian: 'democracy', fascist: 'authoritarian', communist: 'authoritarian' };

/** Countries that share a land border on the 1936 map. */
const NEIGHBOURS: Map<string, Set<string>> = (() => {
  const out = new Map<string, Set<string>>();
  // Outposts (map.ts) do not count, so the borders of Europe stay as they were before the world map of 1.7.
  for (const p of PROVINCES) for (const n of p.neighbours) if (PROVINCES[n].owner !== p.owner && !OUTPOST[p.id] && !OUTPOST[n]) (out.get(p.owner) ?? out.set(p.owner, new Set()).get(p.owner)!).add(PROVINCES[n].owner);
  return out;
})();

// ---------- where the factories, people and raw materials are ----------

/** Provinces joined by their owner's land to its capital: the homeland, as opposed to colonies and islands. */
const HOMELAND: boolean[] = (() => {
  const out = new Array<boolean>(PROVINCES.length).fill(false);
  for (const capital of PROVINCES.filter((p) => p.capital)) {
    const queue = [capital.id];
    out[capital.id] = true;
    while (queue.length) for (const n of PROVINCES[queue.pop()!].neighbours) if (!out[n] && !OUTPOST[n] && PROVINCES[n].owner === capital.owner) (out[n] = true), queue.push(n);
  }
  // Outposts (map.ts) are not homeland even when joined by land, such as Siberia: for now they hold none of the industry.
  return out;
})();

/** Extra weight for the great industrial regions of the 1930s. */
const INDUSTRIAL: Record<string, number> = {
  Rhineland: 12, Saxony: 4, Silesia: 3, Lorraine: 5, Yorkshire: 8, 'Scottish Lowlands': 2, Wales: 3, Lombardy: 8, Piedmont: 4, Donbass: 9, Dnepropetrovsk: 4, Gorky: 3,
  'Upper Silesia': 5, Wallonia: 8, Moravia: 5, Catalonia: 4,
};

/** How much new industry a province draws (factorySite): the great industrial regions, and cities, though a capital's victory points count for less than in WEIGHT. */
const SITE_WEIGHT: number[] = PROVINCES.map((p) => 1 + p.victoryPoints / 4 + (INDUSTRIAL[p.name] ?? 0));

/** How much of its country's industry and people a province holds, before scaling. */
const WEIGHT: number[] = PROVINCES.map((p) => (OUTPOST[p.id] ? 0 : HOMELAND[p.id] ? p.victoryPoints + 1 + (INDUSTRIAL[p.name] ?? 0) : 0.3));

/** Where the steel and oil come from, as shares of the country's total. Anything not listed is at the capital. */
const SITES: Record<string, { steel?: Record<string, number>; oil?: Record<string, number> }> = {
  Germany: { steel: { Rhineland: 0.7, Silesia: 0.3 } },
  France: { steel: { Lorraine: 0.8 } },
  'United Kingdom': { steel: { Yorkshire: 0.5, Wales: 0.3, 'Scottish Lowlands': 0.2 } },
  'Soviet Union': { steel: { Donbass: 0.5, Dnepropetrovsk: 0.2 }, oil: { Azerbaijan: 0.85, Kuban: 0.15 } },
  Poland: { steel: { 'Upper Silesia': 1 }, oil: { Stanisławów: 1 } },
  Sweden: { steel: { Norrbotten: 0.8 } },
  Belgium: { steel: { Wallonia: 1 } },
  Czechoslovakia: { steel: { Moravia: 0.6 } },
  Italy: { steel: { Lombardy: 0.6, Piedmont: 0.4 } },
  Spain: { steel: { 'Basque Country': 1 } },
};

/** Share a whole number out by weights (the "largest remainder" method), so the parts add up exactly. */
function apportion(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact.map((x, i) => ({ i, frac: x - Math.floor(x) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; left > 0; k++, left--) out[order[k].i]++;
  return out;
}

const START = (() => {
  const n = PROVINCES.length;
  const civ = new Array<number>(n).fill(0);
  const mil = new Array<number>(n).fill(0);
  const population = new Array<number>(n).fill(0);
  const steel = new Array<number>(n).fill(0);
  const oil = new Array<number>(n).fill(0);
  for (const c of COUNTRIES) {
    const home = PROVINCES.filter((p) => p.owner === c.name);
    if (!home.length) continue;
    const weights = home.map((p) => WEIGHT[p.id]);
    const total = weights.reduce((a, b) => a + b, 0);
    apportion(c.industry.civ, weights).forEach((x, i) => (civ[home[i].id] = x));
    apportion(c.industry.mil, weights).forEach((x, i) => (mil[home[i].id] = x));
    home.forEach((p, i) => (population[p.id] = (c.industry.population * weights[i]) / total));
    const capital = (home.find((p) => p.capital) ?? home[0]).id;
    for (const [kind, into] of [['steel', steel], ['oil', oil]] as const) {
      let left = 1;
      for (const [name, share] of Object.entries(SITES[c.name]?.[kind] ?? {})) {
        const p = home.find((q) => q.name === name);
        if (!p) throw new Error(`No province called ${name} in ${c.name}`);
        into[p.id] += c.industry[kind] * share;
        left -= share;
      }
      into[capital] += c.industry[kind] * Math.max(0, left);
    }
  }
  return { civ, mil, population, steel, oil };
})();

/** Millions of people, steel and oil in each province. These never change during a game. */
export const POPULATION: readonly number[] = START.population;
export const STEEL: readonly number[] = START.steel;
export const OIL: readonly number[] = START.oil;

// ---------- what a country has to work with today ----------

/** What a country controls today. Factories can be fractions because occupied ones only partly work. */
export interface Tally {
  civ: number;
  mil: number;
  steel: number;
  oil: number;
  /** Millions of its own people living in home provinces it still controls. */
  population: number;
  /** Share of its home victory points held by countries it is at war with. */
  homeLost: number;
  divisions: Record<UnitType, number>;
  wings: Record<PlaneKind, number>;
  ships: Record<ShipKind, number>;
  /** Share of its factories put out of action by bombing. */
  bombed: number;
  /** For a country that lives on its customs (CUSTOMS_STATE): share of its home ports, by victory points, that it no longer holds. */
  portsLost?: number;
}

/**
 * Governments that lived on the ports (1.8). China's government collected little of what the
 * country produced: the land tax went to the provinces, and most of its own income was customs
 * duty and the salt tax, collected in the ports, while its bond market was the banks of Shanghai.
 * Once Japan held the coast, taxes fell by up to `share` and lenders by up to `bonds`, and the
 * government paid for the war with the printing press: prices rose about 2,000 times between 1937
 * and 1945, one of the worst inflations of the war.
 */
export const CUSTOMS_STATE: Record<string, { share: number; bonds: number; grain?: { from: string; share: number } }> = {
  // From July 1941 China collected the land tax in grain instead of money, to feed the army without printing: taxes then fall by only `grain.share`.
  China: { share: 0.7, bonds: 0.9, grain: { from: '1941-07-01', share: 0.6 } },
};
/** The share of its taxes a customs state loses with all its ports gone, on this day. */
function customsShare(w: { day?: number; startDate?: string }, c: (typeof CUSTOMS_STATE)[string]): number {
  if (!c.grain || w.day === undefined || !w.startDate) return c.share;
  return w.day >= Math.round((Date.parse(`${c.grain.from}T00:00:00Z`) - Date.parse(`${w.startDate}T00:00:00Z`)) / 86400000) ? c.grain.share : c.share;
}
const PORT_CACHE = new Map<string, Province[]>();
const PORTS_OF = (name: string): Province[] => {
  let out = PORT_CACHE.get(name);
  if (!out) PORT_CACHE.set(name, (out = PROVINCES.filter((p) => p.owner === name && COAST[p.id].length > 0)));
  return out;
};

type Holdings = Pick<World, 'controller' | 'factories' | 'units' | 'wars'> & { day?: number; startDate?: string; declaredBy?: World['declaredBy']; owner?: string[]; diplomacy?: { tension: number; aims?: Record<string, { incident?: number }> }; fleets?: World['fleets']; wings?: World['wings']; bombed?: World['bombed']; story?: { farEast?: number; fired?: string[] }; mode?: World['mode'] };

export function tallies(w: Holdings): Map<string, Tally> {
  const out = new Map<string, Tally>();
  const get = (name: string): Tally => {
    let t = out.get(name);
    if (!t) out.set(name, (t = { civ: 0, mil: 0, steel: 0, oil: 0, population: 0, homeLost: 0, divisions: { infantry: 0, armour: 0, artillery: 0, airborne: 0 }, wings: { fighter: 0, bomber: 0 }, ships: { capital: 0, escort: 0, submarine: 0, carrier: 0 }, bombed: 0 }));
    return t;
  };
  const standing = new Map<string, number>();
  const vpHome = new Map<string, number>();
  const vpLost = new Map<string, number>();
  for (const p of PROVINCES) {
    const holder = w.controller[p.id];
    const t = get(holder);
    const owner = w.owner ? w.owner[p.id] : p.owner;
    const own = owner === holder;
    // Bombed factories stand idle until they are repaired (air.ts).
    const hit = w.bombed?.[p.id] ?? 0;
    const share = (own ? 1 : OCCUPIED_FACTORIES) * (1 - hit);
    t.civ += w.factories.civ[p.id] * share;
    t.mil += w.factories.mil[p.id] * share;
    t.bombed += (w.factories.civ[p.id] + w.factories.mil[p.id]) * hit;
    standing.set(holder, (standing.get(holder) ?? 0) + w.factories.civ[p.id] + w.factories.mil[p.id]);
    t.steel += STEEL[p.id] * (own ? 1 : OCCUPIED_RESOURCES);
    t.oil += OIL[p.id] * (own ? 1 : OCCUPIED_RESOURCES);
    // The people of annexed land count only in part: few of them would be trusted with a rifle, or serve willingly.
    if (own) t.population += POPULATION[p.id] * (p.owner === holder ? 1 : ANNEXED_PEOPLE);
    vpHome.set(owner, (vpHome.get(owner) ?? 0) + p.victoryPoints);
    if (!own) vpLost.set(owner, (vpLost.get(owner) ?? 0) + p.victoryPoints);
  }
  for (const [name, total] of vpHome) get(name).homeLost = total ? (vpLost.get(name) ?? 0) / total : 0;
  for (const name in CUSTOMS_STATE) {
    let all = 0;
    let lost = 0;
    for (const p of PORTS_OF(name)) (all += p.victoryPoints), (lost += w.controller[p.id] !== name ? p.victoryPoints : 0);
    if (out.has(name)) get(name).portsLost = all ? lost / all : 0;
  }
  for (const u of w.units) get(u.owner).divisions[u.type]++;
  // The Soviet army in the Far East is off the map, but it is still paid for (story.ts).
  if (w.story?.farEast) get('Soviet Union').divisions.infantry += w.story.farEast;
  for (const x of w.wings ?? []) get(x.owner).wings[x.type]++;
  for (const f of w.fleets ?? []) for (const k of SHIP_KINDS) get(f.owner).ships[k] += f.ships[k] ?? 0;
  for (const [name, t] of out) t.bombed = t.bombed > 0 ? t.bombed / Math.max(1, standing.get(name) ?? 1) : 0;
  return out;
}

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** One reason for a number, e.g. "taxes above 25%: -8". */
export interface Reason {
  text: string;
  points: number;
}

/** Everything about a country's economy that follows from its state today. Money is per month. */
export interface EconomyView {
  atWar: boolean;
  civ: number;
  mil: number;
  /** Military factories working on a line, and those standing idle. */
  milUsed: number;
  milFree: number;
  /** Civilian factories building something, and those making consumer goods. */
  building: number;
  consumer: number;
  /** Consumer-goods factories people need, and the share of that need not met (0 to 1). */
  goodsNeed: number;
  shortage: number;
  /** Everything that speeds up or slows down the factories, multiplied together. */
  outputFactor: number;
  factors: { conscription: number; stability: number; inflation: number; tax: number };
  /** How fast construction goes: outputFactor times anything research adds. */
  buildFactor: number;
  /** Everything research and finished plans change (see mods.ts). */
  mods: Mods;
  realGDP: number;
  nominalGDP: number;
  steel: { have: number; need: number; ratio: number };
  oil: { have: number; need: number; ratio: number };
  /** Share of this country's imports being sunk on the way: the loss at sea times how much of its trade goes by sea. */
  blockade: number;
  budget: { taxes: number; exports: number; government: number; upkeep: number; military: number; construction: number; plan: number; imports: number; interest: number; revenue: number; spending: number; balance: number };
  /** Debt as a share of a year's output. */
  debtRatio: number;
  /** What lenders want on new bonds: marketRate = realRate + expected inflation. */
  marketRate: number;
  realRate: number;
  rateReasons: Reason[];
  /** Bonds the public will buy this month, and how willing they are (0 to 1). */
  bondCapacity: number;
  confidence: number;
  /** The part of bondCapacity that is forced saving (rationing in wartime). */
  forcedSaving: number;
  /** At war, how much war support adds to or takes from bond sales (1 = no change). */
  patriotism: number;
  /** Thousands of men the conscription law allows in total. */
  manpowerCap: number;
  /** Division-sets of equipment each line makes a day. */
  lineRate: Record<LineKind, number>;
  stabilityTarget: number;
  stabilityReasons: Reason[];
  /** The tax rate above which stability falls: 25%, more in a war people support. */
  taxThreshold: number;
  warSupportTarget: number;
  /** What makes up the target. They add up to it (before it is kept within 0 to 100). */
  warSupportReasons: Reason[];
  /** At war, and somebody else declared at least one of the wars. */
  attacked: boolean;
  /** How fast divisions regain organisation, from the public's will to fight (0.7 to 1). */
  morale: number;
}

const GOVERNMENT_WORD: Record<Government, string> = { democracy: 'democracy', authoritarian: 'authoritarian government', fascist: 'fascist dictatorship', communist: 'communist dictatorship' };
const stabilityFactor = (s: number): number => 1 - (Math.max(0, 50 - s) / 100) * 0.8;
const inflationFactor = (pi: number): number => (pi > 100 ? 0.75 : pi > 30 ? 0.9 : 1);
const taxFactor = (rate: number): number => 1 - TAX_DRAG * Math.max(0, rate - 0.3);

/** May this conscription law be brought in? Returns the reason if not. Narrowing the law is always allowed. */
export function conscriptionBlocked(e: Economy, country: string, level: number): string | null {
  if (level <= e.conscription) return null;
  const need = (CONSCRIPTION_SUPPORT[level] ?? 0) - SUPPORT_LENIENCY[e.government];
  return Math.round(e.warSupport) < need ? `needs war support of ${need}` : null;
}

/** How willingly an army recovers: full speed unless the country is in a war its people do not want. */
export const moraleOf = (warSupport: number, atWar: boolean): number => (atWar && warSupport < UNWANTED_WAR ? 0.7 + (0.3 * warSupport) / UNWANTED_WAR : 1);

export function economyView(w: Holdings & Pick<World, 'economies'>, country: string, tally?: Tally): EconomyView {
  const e = w.economies[country];
  const t = tally ?? tallies(w).get(country)!;
  // A border incident (diplomacy.ts) is not a war the country's people or its treasury know about.
  const enemies = realEnemiesOf(w, country);
  const atWar = enemies.length > 0;
  const p = e.priceLevel / 100;
  const m = modsOf(e);
  const regime = e.government;

  const milUsed = Math.min(Math.floor(t.mil + 1e-9), LINE_KINDS.reduce((a, k) => a + e.lines[k].factories, 0));
  const building = e.construction.length ? Math.min(e.constructionFactories, Math.floor(t.civ + 1e-9), e.construction.length * BUILDERS_PER_PROJECT) : 0;
  const consumer = t.civ - building;
  const law = CONSCRIPTION[e.conscription];
  // Workers lost to the call-up, less whatever research has done to replace them.
  const lawOutput = 1 - (1 - law.output) * Math.max(0, 1 + m.conscriptionDrag);
  // Taxes take spending money away, so people ask for fewer goods; rationing cuts what they may buy.
  const goodsNeed = GOODS_NEED * t.civ * (e.rationing ? RATIONING_NEED : 1) * clamp(1 - 0.6 * (e.taxRate - 0.2), 0.7, 1.1) * (1 + m.goodsNeed);
  // Cargo sunk at sea: imported steel and oil that never arrive, and food and goods missing from the shops.
  const blockade = clamp(e.blockade * seaDependence(country), 0, 1);
  const shortage = goodsNeed > 0 ? clamp(1 - (consumer * lawOutput * (1 - BLOCKADE_GOODS * blockade)) / goodsNeed, 0, 1) : 0;

  const factors = { conscription: lawOutput, stability: stabilityFactor(e.stability), inflation: inflationFactor(e.inflation), tax: taxFactor(e.taxRate) };
  const outputFactor = factors.conscription * factors.stability * factors.inflation * factors.tax;
  const realGDP = OUTPUT_PER_FACTORY * (t.civ + milUsed) * outputFactor;
  const nominalGDP = realGDP * p;

  const steelNeed = milUsed * (1 + m.resourceNeed);
  const oilNeed = (e.lines.armour.factories + OIL_PER_ARMOUR_DIVISION * t.divisions.armour) * (1 + m.resourceNeed);
  const ratio = (have: number, need: number) => (need <= 0 ? 1 : clamp((have + (e.imports ? Math.max(0, need - have) * (1 - blockade) : 0)) / need, 0, 1));
  const steel = { have: t.steel, need: steelNeed, ratio: ratio(t.steel, steelNeed) };
  const oil = { have: t.oil, need: oilNeed, ratio: ratio(t.oil, oilNeed) };
  const gap = (have: number, need: number) => Math.max(0, need - have);
  const imports = e.imports ? (gap(t.steel, steelNeed) * PRICE.steel + gap(t.oil, oilNeed) * PRICE.oil) * p : 0;
  const exports = (gap(steelNeed, t.steel) * PRICE.steel + gap(oilNeed, t.oil) * PRICE.oil) * Math.min(1, EXPORT_SHARE + m.exportShare) * p;

  const customs = CUSTOMS_STATE[country];
  const portsLost = customs ? t.portsLost ?? 0 : 0;
  const taxes = e.taxRate * nominalGDP * (e.rationing ? 1 - BLACK_MARKET_TAX_LOSS * (1 + m.rationingCost) : 1) * (1 + m.taxRevenue) * (1 - (customs ? customsShare(w, customs) : 0) * portsLost);
  const government = GOVERNMENT_SHARE * nominalGDP;
  const upkeep = (UNIT_TYPES.reduce((a, k) => a + t.divisions[k] * UPKEEP[k], 0) + PLANE_KINDS.reduce((a, k) => a + t.wings[k] * FORCE_UPKEEP[k], 0) + SHIP_KINDS.reduce((a, k) => a + t.ships[k] * FORCE_UPKEEP[k], 0)) * (atWar ? WAR_UPKEEP : 1) * payLevel(country) * p;
  const military = FACTORY_COST * milUsed * p;
  const construction = FACTORY_COST * building * p;
  const interest = (e.debt * e.debtRate) / 100 / 12;
  const plan = (e.plan.active ? planById(e.plan.active)?.cost ?? 0 : 0) * nominalGDP;
  const revenue = taxes + exports;
  const spending = government + upkeep + military + construction + plan + imports + interest;

  const debtRatio = nominalGDP > 0 ? e.debt / (12 * nominalGDP) : 0;
  const rateReasons: Reason[] = [{ text: 'what lenders want from a safe borrower', points: BASE_REAL_RATE }];
  if (debtRatio > 0.6) rateReasons.push({ text: `debt above 60% of a year's output`, points: 5 * (debtRatio - 0.6) });
  if (atWar) rateReasons.push({ text: 'the country is at war', points: 2 });
  if (t.homeLost > 0) rateReasons.push({ text: 'the war is going badly: home provinces lost', points: 8 * t.homeLost });
  if (m.realRate) rateReasons.push({ text: 'a pledge of sound money', points: m.realRate });
  const realRate = Math.max(0.5, rateReasons.reduce((a, r) => a + r.points, 0));
  // Fisher: lenders want the real rate plus the inflation they expect. In a war with rationing the
  // state fixes the rate instead (financial repression): savers have nowhere else to put their money.
  const repressed = atWar && e.rationing;
  const marketRate = repressed ? Math.min(WAR_RATE_CAP, realRate + Math.max(0, e.expected)) : realRate + Math.max(0, e.expected);
  const trust = clamp(1 - Math.max(0, debtRatio - 1.5) / 1.5, 0, 1) * clamp(1 - Math.max(0, e.inflation - 10) / 20, 0, 1) * clamp(1 - 1.5 * t.homeLost, 0, 1);
  const confidence = atWar && regime === 'communist' ? Math.max(trust, COMPULSORY_LOANS) : trust;
  // In wartime bonds sell on patriotism as well as on trust.
  const patriotism = atWar ? 0.7 + (0.6 * e.warSupport) / 100 : 1;
  const forcedSaving = atWar && e.rationing ? FORCED_SAVING * nominalGDP * clamp(1 - Math.max(0, e.inflation - FORCED_SAVING_FROM) / (FORCED_SAVING_GONE_AT - FORCED_SAVING_FROM), 0, 1) : 0;
  const bondCapacity = (BOND_APPETITE * nominalGDP * confidence * (1 + m.bondAppetite) * patriotism + forcedSaving) * (1 - (customs?.bonds ?? 0) * portsLost);

  const manpowerCap = t.population * 1000 * law.share * (1 + m.manpower);
  const lineRate = {} as Record<LineKind, number>;
  for (const k of LINE_KINDS) lineRate[k] = (e.lines[k].factories * e.lines[k].efficiency * outputFactor * (1 + m.lineOutput) * steel.ratio * (k === 'armour' ? oil.ratio : 1)) / KIT_COST[k];

  // War support: where it is heading, and why.
  const attacked = enemies.some((x) => {
    const by = w.declaredBy?.[warKey(country, x)];
    return by !== undefined && by !== country;
  });
  const aggressor = atWar && !attacked && enemies.every((x) => w.declaredBy?.[warKey(country, x)] === country);
  const warSupportReasons: Reason[] = [{ text: `where it rests in peacetime under a ${GOVERNMENT_WORD[regime]}`, points: WAR_SUPPORT_BASE[regime] }];
  const support = (text: string, points: number) => Math.abs(points) > 0.05 && warSupportReasons.push({ text, points });
  if (attacked) support('the country was attacked', ATTACKED_SUPPORT);
  if (aggressor) support('a war this country started', AGGRESSOR_SUPPORT[regime]);
  if (!atWar) {
    // Only the wars of Europe alarm a country of Europe (1.8): not Japan's war in China, nor a border incident.
    const near = EUROPEAN.has(country);
    const fighting = new Set(w.wars.filter((k) => !w.diplomacy?.aims?.[k]?.incident).flatMap((k) => k.split('|')).filter((c) => !near || EUROPEAN.has(c)));
    support('war elsewhere in Europe', Math.min(ALARM_MAX, ALARM_PER_COUNTRY * fighting.size));
    support('world tension', TENSION_SUPPORT * (w.diplomacy?.tension ?? 0));
    if ([...(NEIGHBOURS.get(country) ?? [])].some((n) => fighting.has(n))) support('a neighbour is at war', ALARM_NEIGHBOUR);
  }
  support('home provinces in enemy hands', -HOME_LOST_SUPPORT * t.homeLost);
  support(e.mood >= 0 ? 'victories at the front' : 'defeats at the front', e.mood);
  support('war weariness', -e.weariness);
  support('inflation above 10% a year', -Math.min(15, 0.3 * Math.max(0, e.inflation - 10)));
  support('shortages in the shops', -25 * shortage);
  support('enemy bombing of the cities', -Math.min(10, 40 * t.bombed));
  if (!atWar) support('mass conscription in peacetime', -5 * Math.max(0, e.conscription - 2));
  support('civil defence and national plans', m.warSupport);
  // America (1.9, america.ts): staying out of Europe's war, until Pearl Harbor.
  if (w.mode === 'story' && country === 'United States') {
    const fired = w.story?.fired ?? [];
    if (fired.includes('pearl-harbor')) support('Pearl Harbor: Japan has attacked the United States', AMERICAN_OPINION.pearlHarbor);
    // Europe's tension was not America's: isolation cancels what world tension adds, and more.
    else if (!atWar) support('most Americans want to stay out of other people\'s wars', -AMERICAN_OPINION.isolation - TENSION_SUPPORT * (w.diplomacy?.tension ?? 0));
    if (fired.includes('shoot-on-sight') && !atWar) support('U-boats sink American ships', AMERICAN_OPINION.shootOnSight);
  }
  const warSupportTarget = clamp(warSupportReasons.reduce((a, r) => a + r.points, 0), 0, 100);

  // People put up with higher taxes in a war they believe in.
  const taxThreshold = 0.25 + m.taxThreshold + (atWar ? (WAR_TAX_TOLERANCE * e.warSupport) / 100 : 0);
  const stabilityReasons: Reason[] = [];
  const minus = (text: string, points: number) => Math.abs(points) > 0.05 && stabilityReasons.push({ text, points: -points });
  minus(`taxes above ${Math.round(taxThreshold * 100)}% of output`, TAX_STABILITY * 100 * Math.max(0, e.taxRate - taxThreshold));
  minus('inflation above 10% a year', Math.min(30, 0.5 * Math.max(0, e.inflation - 10)));
  minus('hyperinflation: money is losing its meaning', e.inflation > 100 ? 15 : 0);
  minus('prices are falling fast (deflation)', e.inflation < -5 ? 5 : 0);
  minus('shortages in the shops', 40 * shortage);
  minus('enemy bombing of the cities', Math.min(8, 30 * t.bombed));
  minus('rationing and price controls', e.rationing ? 5 * (1 + m.rationingCost) : 0);
  minus('heavy conscription', 3 * Math.max(0, e.conscription - 2));
  minus('people do not want this war', atWar ? 0.5 * Math.max(0, UNWANTED_WAR - e.warSupport) : 0);
  minus('the country is united behind the war', atWar && e.warSupport >= UNITED ? -5 : 0);
  minus('public works and reforms', -m.stability);
  stabilityReasons.sort((a, b) => a.points - b.points);
  const stabilityTarget = clamp(STABILITY_BASE + stabilityReasons.reduce((a, r) => a + r.points, 0), 0, 100);

  return {
    atWar, civ: t.civ, mil: t.mil, milUsed, milFree: Math.floor(t.mil + 1e-9) - milUsed, building, consumer, goodsNeed, shortage, outputFactor, factors, buildFactor: outputFactor * (1 + m.buildSpeed), mods: m, realGDP, nominalGDP, steel, oil, blockade,
    budget: { taxes, exports, government, upkeep, military, construction, plan, imports, interest, revenue, spending, balance: revenue - spending },
    debtRatio, marketRate, realRate, rateReasons, bondCapacity, confidence, forcedSaving, patriotism, manpowerCap, lineRate, stabilityTarget, stabilityReasons,
    taxThreshold, warSupportTarget, warSupportReasons, attacked, morale: moraleOf(e.warSupport, atWar),
  };
}

// ---------- the start of a game ----------

/** Countries whose armies were all volunteers in 1936: Britain, and (1.9) the United States and the Dominions. */
const VOLUNTEER_ARMIES = ['United Kingdom', 'United States', 'Canada', 'Australia', 'New Zealand', 'South Africa'];
/** The largest share of its military factories' output a country may set aside for Lend-Lease (america.ts). */
export const LEND_LEASE_MAX = 0.5;

const START_TAX: Record<Government, number> = { democracy: 0.22, authoritarian: 0.22, fascist: 0.22, communist: 0.25 };

const emptyEconomy = (): Economy => ({
  government: 'democracy',
  treasury: 0, debt: 0, debtRate: BASE_REAL_RATE + BANK_CREDIT, money: 0, priceLevel: 100, inflation: BANK_CREDIT, expected: BANK_CREDIT, taxRate: 0.22, bondShare: 1, rationing: false, imports: true,
  conscription: 1, stability: 70, warSupport: 40, mood: 0, weariness: 0, crisisMonths: 0, governmentsFallen: 0, research: emptyResearch(1), plan: emptyPlan(), manpower: 0, callUp: 0, blockade: 0,
  stock: Object.fromEntries(LINE_KINDS.map((k) => [k, 0])) as Record<LineKind, number>,
  lines: Object.fromEntries(LINE_KINDS.map((k) => [k, { factories: 0, efficiency: LINE_START }])) as Record<LineKind, Economy['lines'][LineKind]>,
  constructionFactories: 0, construction: [], training: [], printedThisMonth: 0, borrowedThisMonth: 0, balanceThisMonth: 0, moneyAtMonthStart: 0,
  causes: { carry: 0.8 * BANK_CREDIT, expectations: 0, printing: 0, credit: 0.2 * BANK_CREDIT, growth: 0, shortage: 0 }, history: [],
});

/** The factories standing in each province on 1 January 1936. */
export const startFactories = (): World['factories'] => ({ civ: [...START.civ], mil: [...START.mil] });

/**
 * Every country's economy on day one. Each starts with its budget roughly balanced (the tax
 * rate is set to do that, between 15% and 35%), debt worth half a year's output, a month of
 * spending in the treasury, and its military factories split the way its army is made up.
 */
export function startEconomies(w: Holdings): Record<string, Economy> {
  const out: Record<string, Economy> = {};
  const all = tallies(w);
  for (const c of COUNTRIES) {
    const t = all.get(c.name);
    if (!t) continue;
    const e = emptyEconomy();
    e.research = emptyResearch(researchSlots(c.name));
    e.conscription = VOLUNTEER_ARMIES.includes(c.name) ? 0 : 1;
    e.government = c.government;
    e.taxRate = START_TAX[c.government];
    const total = c.startArmy[0] + c.startArmy[1] + c.startArmy[2];
    const mil = Math.floor(t.mil);
    const split = total ? apportion(mil, c.startArmy.map((n, i) => n * KIT_COST[START_TYPES[i]])) : [mil, 0, 0];
    START_TYPES.forEach((k, i) => (e.lines[k] = { factories: split[i], efficiency: 0.75 }));
    out[c.name] = e;
    const probe = { ...w, economies: out };
    let v = economyView(probe, c.name, t);
    e.debt = START_DEBT * 12 * v.nominalGDP;
    e.money = e.moneyAtMonthStart = START_MONEY * 12 * v.nominalGDP;
    // The tax rate that balances the budget, within sensible limits.
    v = economyView(probe, c.name, t);
    const needed = v.nominalGDP > 0 ? (v.budget.spending - v.budget.exports) / v.nominalGDP : e.taxRate;
    e.taxRate = clamp(Math.ceil(needed * 100) / 100, 0.15, 0.35);
    v = economyView(probe, c.name, t);
    e.treasury = v.budget.spending;
    e.manpower = Math.max(0, v.manpowerCap - total * MEN_PER_DIVISION);
    // A month of production is already in the depots.
    for (const k of START_TYPES) e.stock[k] = v.lineRate[k] * 30;
    e.stability = v.stabilityTarget;
    e.warSupport = v.warSupportTarget;
  }
  return out;
}

// ---------- orders ----------

const cloneEconomy = (e: Economy): Economy => ({
  ...e,
  stock: { ...e.stock },
  ...(e.aid ? { aid: { ...e.aid } } : {}),
  lines: Object.fromEntries(LINE_KINDS.map((k) => [k, { ...e.lines[k] }])) as Economy['lines'],
  construction: e.construction.map((c) => ({ ...c })),
  training: e.training.map((t) => ({ ...t })),
  research: { slots: [...e.research.slots], progress: { ...e.research.progress }, done: [...e.research.done] },
  plan: { ...e.plan, done: [...e.plan.done] },
});

/** A copy of every economy that is safe to change. Histories are shared: they are replaced, never edited. */
export function cloneEconomies(es: Record<string, Economy>): Record<string, Economy> {
  const out: Record<string, Economy> = {};
  for (const name in es) out[name] = cloneEconomy(es[name]);
  return out;
}

/** Orders about armies carry a country too, but belong to armies.ts. */
/** Orders that carry a `country` but are not about the economy: armies and joint attacks. */
const ARMY_ORDERS = new Set(['formArmy', 'armyOrder', 'armyUnits', 'armySettings', 'disbandArmy', 'strike']);
export type EconomyOrder = Exclude<Extract<Order, { country: string }>, { type: 'formArmy' | 'armyOrder' | 'armyUnits' | 'armySettings' | 'disbandArmy' | 'strike' }>;
export const isEconomyOrder = (o: Order): o is EconomyOrder => 'country' in o && !ARMY_ORDERS.has(o.type);

/** Where a new division forms: the capital, or failing that the biggest home city the country still holds. */
export function musterPoint(controller: string[], country: string, owner?: string[]): number | null {
  let best: number | null = null;
  // The 1936 capital first, then the biggest city of the land that is the country's own today.
  for (const p of PROVINCES) if (p.capital && p.owner === country && controller[p.id] === country && (!owner || owner[p.id] === country)) return p.id;
  for (const p of PROVINCES) {
    if ((owner ? owner[p.id] : p.owner) !== country || controller[p.id] !== country) continue;
    if (p.capital) return p.id;
    if (best === null || p.victoryPoints > PROVINCES[best].victoryPoints) best = p.id;
  }
  return best;
}

/**
 * Where a country puts its next new factory (an AI's construction, and the factories a national
 * plan hands over): the home province furthest below its fair share of the country's industry,
 * by the same weights as the 1936 industry (WEIGHT), and away from the borders and the front. Real industry was
 * spread over many regions (the Ruhr, Saxony, Silesia, Berlin; the Urals after 1941), so losing
 * one city never stopped a country's whole war production. `planned` are sites already chosen.
 */
export function factorySite(d: Pick<World, 'controller' | 'factories' | 'wars'> & { owner?: string[]; asleep?: string[] }, country: string, planned: number[] = []): number | null {
  // How many steps from land held by anyone else (a border, or the front): 1 next to it, 2 or more behind it.
  // Planners built away from the borders even in peacetime: the Soviet Union in the Urals and on the Volga in the 1930s.
  const danger = (id: number): number => {
    let ring = [id];
    const seen = new Set(ring);
    for (let step = 1; step <= 1; step++) {
      const next: number[] = [];
      for (const q of ring) for (const n of PROVINCES[q].neighbours) {
        if (seen.has(n)) continue;
        if (d.controller[n] !== country && !beyond(n, country, d.controller[n], d.asleep)) return step;
        seen.add(n);
        next.push(n);
      }
      ring = next;
    }
    return 2;
  };
  const home = PROVINCES.filter((p) => HOMELAND[p.id] && p.owner === country && (d.owner ? d.owner[p.id] : p.owner) === country && d.controller[p.id] === country);
  if (!home.length) return musterPoint(d.controller, country, d.owner);
  const safety = new Map(home.map((p) => [p.id, danger(p.id)]));
  const safest = Math.max(...safety.values());
  let best: number | null = null;
  let bestScore = Infinity;
  for (const p of home) {
    if (safety.get(p.id)! < safest) continue;
    const there = d.factories.civ[p.id] + d.factories.mil[p.id] + planned.filter((x) => x === p.id).length;
    const score = there / SITE_WEIGHT[p.id];
    if (score < bestScore - 1e-9) (best = p.id), (bestScore = score);
  }
  return best;
}

/**
 * Where a newly trained division joins the army: the capital while it has room (fewer divisions
 * than half of what it can supply), otherwise the least crowded home province that has a supply
 * link. This keeps a growing army from piling up in one place.
 */
export function formUpPoint(d: Pick<World, 'controller' | 'units'> & { owner?: string[] }, country: string): number | null {
  const capital = musterPoint(d.controller, country, d.owner);
  if (capital === null) return null;
  const count = new Map<number, number>();
  for (const u of d.units) count.set(u.at, (count.get(u.at) ?? 0) + 1);
  const crowding = (p: number) => (count.get(p) ?? 0) / supplyCapacity(p);
  if (crowding(capital) < 0.5) return capital;
  const linked = linkedProvinces(d.controller, country);
  let best = capital;
  for (const p of PROVINCES) {
    // Not in an outpost (map.ts) such as Siberia or India: new divisions form up where the war of the Europe-only map is.
    if ((d.owner ? d.owner[p.id] : p.owner) !== country || d.controller[p.id] !== country || !linked[p.id] || OUTPOST[p.id]) continue;
    const better = crowding(p.id) - crowding(best);
    if (better < -1e-9 || (Math.abs(better) <= 1e-9 && p.victoryPoints > PROVINCES[best].victoryPoints)) best = p.id;
  }
  return best;
}

/** Why a division of this type cannot be raised right now, or null if it can. */
export function cannotRaise(e: Economy, type: UnitType): string | null {
  if (type === 'airborne' && !modsOf(e).airborne) return 'needs the Airborne forces technology';
  if (e.stock[type] < 1) return 'no finished equipment yet';
  if (e.manpower < MEN_PER_DIVISION) return 'not enough manpower';
  return null;
}

/** Carry out one economic order on an economy that is being changed. Orders that make no sense are ignored. */
export function giveEconomyOrder(d: Pick<World, 'economies' | 'controller' | 'factories' | 'units' | 'wars'> & { day?: number; startDate?: string; owner?: string[] }, capitulated: string[], o: EconomyOrder): void {
  const e = d.economies[o.country];
  if (!e || capitulated.includes(o.country)) return;
  switch (o.type) {
    case 'setTax':
      if (Number.isFinite(o.rate)) e.taxRate = clamp(Math.round(o.rate * 100) / 100, TAX_MIN, TAX_MAX);
      break;
    case 'setBondShare':
      if (Number.isFinite(o.share)) e.bondShare = clamp(o.share, 0, 1);
      break;
    case 'setRationing':
      e.rationing = !!o.on;
      break;
    case 'setImports':
      e.imports = !!o.on;
      break;
    case 'setLendLease': {
      if (!Number.isFinite(o.share)) break;
      e.lendLease = clamp(o.share, 0, LEND_LEASE_MAX);
      break;
    }
    case 'setConscription': {
      const level = clamp(Math.round(o.level), 0, CONSCRIPTION.length - 1);
      if (level === e.conscription || !Number.isFinite(o.level) || conscriptionBlocked(e, o.country, level)) break;
      const people = tallies(d).get(o.country)?.population ?? 0;
      // A wider law calls up more men over the coming months; a narrower one sends home those not yet in a division.
      const change = (CONSCRIPTION[level].share - CONSCRIPTION[e.conscription].share) * people * 1000;
      if (change >= 0) {
        // Trained reservists report within days; the rest are called up class by class.
        e.manpower += RESERVISTS * change;
        e.callUp = (e.callUp ?? 0) + (1 - RESERVISTS) * change;
      }
      else {
        const waiting = e.callUp ?? 0;
        e.callUp = Math.max(0, waiting + change);
        e.manpower = Math.max(0, e.manpower + Math.min(0, waiting + change));
      }
      if (level > e.conscription) e.stability = Math.max(0, e.stability - 2 * (level - e.conscription));
      e.conscription = level;
      break;
    }
    case 'setLine': {
      if (!LINE_KINDS.includes(o.unit) || !Number.isFinite(o.factories)) break;
      if (o.unit === 'airborne' && !modsOf(e).airborne && o.factories > 0) break;
      const line = e.lines[o.unit];
      const mil = Math.floor((tallies(d).get(o.country)?.mil ?? 0) + 1e-9);
      const others = LINE_KINDS.reduce((a, k) => a + (k === o.unit ? 0 : e.lines[k].factories), 0);
      const n = clamp(Math.round(o.factories), 0, Math.max(0, mil - others));
      // Factories added to a line start at half speed, which pulls the line's average down.
      if (n > line.factories) line.efficiency = (line.efficiency * line.factories + LINE_START * (n - line.factories)) / n;
      if (n === 0) line.efficiency = LINE_START;
      line.factories = n;
      break;
    }
    case 'setConstruction':
      if (Number.isFinite(o.factories)) e.constructionFactories = clamp(Math.round(o.factories), 0, Math.floor((tallies(d).get(o.country)?.civ ?? 0) + 1e-9));
      break;
    case 'build': {
      const p = PROVINCES[o.province];
      if (!p || (o.kind !== 'civ' && o.kind !== 'mil') || e.construction.length >= 12) break;
      // Only in your own home provinces that you still hold.
      if ((d.owner ? d.owner[p.id] : p.owner) !== o.country || d.controller[p.id] !== o.country) break;
      e.construction.push({ kind: o.kind, province: p.id, done: 0 });
      break;
    }
    case 'cancelBuild':
      if (Number.isInteger(o.index) && o.index >= 0 && o.index < e.construction.length) e.construction.splice(o.index, 1);
      break;
    case 'raiseWing':
      break; // handled with the other air orders in world.ts, which knows where the wings are
    case 'raise':
      if (!UNIT_TYPES.includes(o.unit) || cannotRaise(e, o.unit)) break;
      e.stock[o.unit] -= 1;
      e.manpower -= MEN_PER_DIVISION;
      e.training.push({ type: o.unit, daysLeft: TRAINING_DAYS[o.unit] });
      break;
    case 'setResearch': {
      const r = e.research;
      if (!Number.isInteger(o.slot) || o.slot < 0 || o.slot >= r.slots.length) break;
      if (o.tech === null) {
        r.slots[o.slot] = null;
        break;
      }
      const tech = techById(o.tech);
      if (!tech || cannotResearch(r, tech)) break;
      // A technology can only be on one team: moving it here frees the team it was on.
      const other = r.slots.indexOf(tech.id);
      if (other >= 0) r.slots[other] = null;
      r.slots[o.slot] = tech.id;
      break;
    }
    case 'startPlan': {
      const plan = planById(o.plan);
      const year = yearAt(d.startDate ?? '1936-01-01', d.day ?? 0);
      if (!plan || cannotStartPlan(e.plan, plan, o.country, year, enemiesOf(d, o.country).length > 0)) break;
      e.plan.active = plan.id;
      e.plan.daysDone = 0;
      break;
    }
    case 'cancelPlan':
      e.plan.active = null;
      e.plan.daysDone = 0;
      break;
  }
}

/** A battle has ended: the public's mood moves with the result. */
export function onBattleEnded(economies: Record<string, Economy>, winners: string[], losers: string[]): void {
  for (const name of winners) if (economies[name]) economies[name].mood = clamp(economies[name].mood + MOOD_PER_BATTLE, -MOOD_MAX, MOOD_MAX);
  for (const name of losers) if (economies[name]) economies[name].mood = clamp(economies[name].mood - MOOD_PER_BATTLE, -MOOD_MAX, MOOD_MAX);
}

/** Hand over what a finished plan gives. Returns false if it has to wait (new factories need a home province to stand in). */
function completePlan(d: EconomyDraft, name: string, e: Economy, plan: Plan, v: EconomyView): boolean {
  const g = plan.grant ?? {};
  if (g.mil || g.civ) {
    if (factorySite(d, name) === null) return false;
    // One at a time, each where it is most needed (factorySite).
    for (const kind of ['mil', 'civ'] as const) for (let n = 0; n < (g[kind] ?? 0); n++) d.factories[kind][factorySite(d, name)!] += 1;
  }
  for (const k of UNIT_TYPES) e.stock[k] += g.stock?.[k] ?? 0;
  if (g.treasury) e.treasury += g.treasury * v.nominalGDP;
  if (g.stability) e.stability = clamp(e.stability + g.stability, 0, 100);
  e.plan.done.push(plan.id);
  e.plan.active = null;
  e.plan.daysDone = 0;
  return true;
}

// ---------- one day ----------

/** The parts of the world the economy changes during a day. */
export interface EconomyDraft {
  day: number;
  owner?: string[];
  /** Countries sitting out the war (World.asleep). */
  asleep?: string[];
  diplomacy?: { tension: number; aims?: Record<string, { incident?: number }> };
  startDate: string;
  fleets?: World['fleets'];
  wings?: World['wings'];
  bombed?: World['bombed'];
  units: Unit[];
  nextUnitId: number;
  controller: string[];
  wars: string[];
  declaredBy?: World['declaredBy'];
  economies: Record<string, Economy>;
  factories: World['factories'];
  story?: { farEast?: number };
  mode?: World['mode'];
  players?: string[];
}

/**
 * Governments that held on through every crisis of the war (1.8). Chiang Kai-shek's government
 * lost its capital, its ports and its money, and was never overthrown before 1945. In Story mode
 * the government of an AI country on this list does not fall; a player's still can.
 */
export const STEADY_GOVERNMENTS = ['China'];

/** Is the day after `day` the first of a month? */
export function monthEnds(startDate: string, day: number): boolean {
  const d = new Date(`${startDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + day + 1);
  return d.getUTCDate() === 1;
}

/**
 * One day of every economy: collect taxes, pay the bills and cover any shortfall; run the
 * production lines; build; train. New divisions join `d.units`. Returns each country's oil
 * ratio, which step() uses to hold back armoured divisions that have no fuel.
 */
export function runEconomies(d: EconomyDraft, capitulated: string[]): Map<string, number> {
  const all = tallies(d);
  const oil = new Map<string, number>();
  for (const name in d.economies) {
    if (capitulated.includes(name)) continue;
    const e = d.economies[name];
    const t = all.get(name);
    if (!t) continue;

    // Lost factories: lines shrink to what is left, the biggest line first.
    const mil = Math.floor(t.mil + 1e-9);
    for (let used = LINE_KINDS.reduce((a, k) => a + e.lines[k].factories, 0); used > mil; used--) {
      const big = LINE_KINDS.reduce((a, k) => (e.lines[k].factories > e.lines[a].factories ? k : a));
      e.lines[big].factories--;
    }
    e.constructionFactories = Math.min(e.constructionFactories, Math.floor(t.civ + 1e-9));

    const v = economyView(d, name, t);
    oil.set(name, v.oil.ratio);

    // Money. A shortfall is covered first from the treasury, then by bonds, then by the printing press.
    const net = v.budget.balance / 30;
    e.balanceThisMonth += net;
    e.treasury += net;
    if (e.treasury < 0) {
      const short = -e.treasury;
      e.treasury = 0;
      // Bonds nobody wants to buy end up at the central bank, which pays for them with new money.
      const borrowed = Math.min(short * e.bondShare, Math.max(0, v.bondCapacity - e.borrowedThisMonth));
      const printed = short - borrowed;
      if (borrowed > 0) {
        e.debtRate = (e.debt * e.debtRate + borrowed * v.marketRate) / (e.debt + borrowed);
        e.debt += borrowed;
        e.borrowedThisMonth += borrowed;
      }
      e.money += printed;
      e.printedThisMonth += printed;
    } else if (e.debt > 0 && e.treasury > v.budget.spending) {
      // More than a month of spending in hand: pay off debt with the rest.
      const repay = Math.min(e.debt, e.treasury - v.budget.spending);
      e.debt -= repay;
      e.treasury -= repay;
    }

    // Production lines.
    for (const k of LINE_KINDS) {
      const line = e.lines[k];
      if (!line.factories) continue;
      // Lend-Lease (1.9): a share of what the line makes is set aside for other countries' convoys (america.ts).
      const aid = e.lendLease ? e.lendLease * v.lineRate[k] : 0;
      if (aid > 0) (e.aid ??= {})[k] = (e.aid[k] ?? 0) + aid;
      e.stock[k] += v.lineRate[k] - aid;
      line.efficiency = Math.min(1, line.efficiency + LINE_GAIN * (1 + v.mods.lineGain));
    }

    // Construction, first project first. A project in a province you have lost waits.
    let builders = v.building;
    for (let i = 0; i < e.construction.length && builders > 0; i++) {
      const job = e.construction[i];
      if (d.controller[job.province] !== name) continue;
      const crew = Math.min(BUILDERS_PER_PROJECT, builders);
      builders -= crew;
      job.done += crew * v.buildFactor;
      if (job.done >= BUILD_COST[job.kind]) {
        d.factories[job.kind][job.province]++;
        e.construction.splice(i--, 1);
      }
    }

    // Training. A finished division forms up at the capital, or nearby if the capital is full.
    for (let i = 0; i < e.training.length; i++) {
      const job = e.training[i];
      if (job.daysLeft > 0) job.daysLeft--;
      if (job.daysLeft > 0) continue;
      const at = formUpPoint(d, name);
      if (at === null) continue; // nowhere to form up: it waits
      d.units.push({ id: d.nextUnitId++, owner: name, type: job.type, at, strength: 100, organisation: Math.min(100, NEW_DIVISION_ORGANISATION + v.mods.newDivisionOrg), path: [], progress: 0, dugIn: 0, supply: 1 });
      e.training.splice(i--, 1);
    }

    // Research teams and the national plan.
    runResearch(e.research, yearAt(d.startDate, d.day));
    const plan = e.plan.active ? planById(e.plan.active) : undefined;
    if (plan) {
      e.plan.daysDone = Math.min(plan.days, e.plan.daysDone + 1);
      if (e.plan.daysDone >= plan.days) completePlan(d, name, e, plan, v);
    } else if (e.plan.active) e.plan.active = null;

    if (monthEnds(d.startDate, d.day)) closeMonth(d, name, e, economyView(d, name, tallies(d).get(name)));
  }
  return oil;
}

/**
 * The end of a month: work out inflation, move stability, and write the month into the history.
 *
 *   inflation = 0.8 x last month's inflation
 *             + 0.1 x (expected inflation - last month's), if people expect more
 *             + 0.2 x (money growth - economy growth)
 *             + shortages
 */
function closeMonth(d: EconomyDraft, name: string, e: Economy, v: EconomyView): void {
  const last = e.inflation;
  // Growth of real output over the past twelve months (or since the start of the game), in per cent.
  const then = e.history.length >= 12 ? e.history[e.history.length - 12] : e.history[0];
  const growth = then && then.realGDP > 0 ? clamp((v.realGDP / then.realGDP - 1) * 100, -20, 20) : 0;
  // Once people expect fast inflation they spend money as soon as they get it, which makes it worse.
  const velocity = 1 + Math.max(0, e.expected - 20) / 100;
  const controls = e.rationing ? 0.75 : 1;
  const printedPct = e.moneyAtMonthStart > 0 ? (e.printedThisMonth / e.moneyAtMonthStart) * 1200 : 0;
  const causes: InflationCauses = {
    carry: 0.8 * last,
    expectations: 0.1 * Math.max(0, e.expected - last),
    printing: 0.2 * printedPct * velocity * controls,
    credit: 0.2 * BANK_CREDIT,
    // In a growing economy the banks lend enough to match, so only a shrinking one moves prices.
    growth: 0 - 0.2 * Math.min(0, growth),
    shortage: SHORTAGE_PUSH * v.shortage * (e.rationing ? 0.5 : 1),
  };
  let inflation = causes.carry + causes.expectations + causes.printing + causes.credit + causes.growth + causes.shortage;
  inflation = clamp(inflation, -20, 5000);
  e.causes = causes;
  e.inflation = inflation;
  e.expected = 0.85 * e.expected + 0.15 * inflation;
  e.priceLevel *= 1 + inflation / 1200;
  // The banks lend a little more each year as well.
  e.money *= 1 + (BANK_CREDIT + Math.max(0, growth)) / 1200;
  // Old bonds are repaid and replaced at today's rate, about one sixtieth of the debt a month.
  e.debtRate += (v.marketRate - e.debtRate) / 60;
  e.stability = clamp(e.stability + 0.2 * (v.stabilityTarget - e.stability), 0, 100);
  // The home front: war support moves the same way, battles fade from memory, a long war wears people down.
  e.warSupport = clamp(e.warSupport + 0.2 * (v.warSupportTarget - e.warSupport), 0, 100);
  e.mood *= 0.8;
  e.weariness = clamp(e.weariness + (v.atWar ? 0.5 : -1), 0, WEARINESS_MAX);
  // Three months of crisis and the government falls. Its successor starts with some goodwill,
  // but the national plan is abandoned and the will to fight takes a knock.
  e.crisisMonths = e.stability < CRISIS_STABILITY ? e.crisisMonths + 1 : 0;
  const steady = d.mode === 'story' && !d.players?.includes(name) && STEADY_GOVERNMENTS.includes(name);
  if (e.crisisMonths >= CRISIS_MONTHS && !steady) {
    e.crisisMonths = 0;
    e.governmentsFallen++;
    e.government = AFTER_A_FALL[e.government];
    e.stability = 45;
    e.warSupport = clamp(e.warSupport - 10, 0, 100);
    e.plan.active = null;
    e.plan.daysDone = 0;
  }
  // Young men come of age: each year's class adds YOUTH of the law's total. And the men called up under a wider law report.
  const reporting = (e.callUp ?? 0) * CALL_UP_RATE;
  e.callUp = (e.callUp ?? 0) - reporting;
  e.manpower += (v.manpowerCap * YOUTH) / 12 + reporting;

  const record: MonthRecord = {
    day: d.day + 1, inflation, priceLevel: e.priceLevel, debtRatio: v.debtRatio, treasury: e.treasury, balance: e.balanceThisMonth, stability: e.stability,
    printed: e.printedThisMonth, borrowed: e.borrowedThisMonth, realGDP: v.realGDP, shortage: v.shortage, warSupport: e.warSupport,
  };
  e.history = [...e.history, record].slice(-120);
  e.printedThisMonth = 0;
  e.borrowedThisMonth = 0;
  e.balanceThisMonth = 0;
  e.moneyAtMonthStart = e.money;
}

/**
 * Bring a resting division back up to strength. Each point of strength needs equipment from
 * the stock for its type and men from the manpower pool. Returns the strength gained.
 */
export function reinforce(e: Economy | undefined, u: Unit, share: number): number {
  if (!e || u.strength >= 100 || share <= 0) return 0;
  const want = Math.min(100 - u.strength, REINFORCE_PER_DAY * share);
  const gain = Math.max(0, Math.min(want, e.stock[u.type] * 100, (e.manpower / MEN_PER_DIVISION) * 100));
  e.stock[u.type] -= gain / 100;
  e.manpower -= (gain / 100) * MEN_PER_DIVISION;
  return gain;
}

/** The real interest rate on new bonds once inflation is taken off: r = i - pi. */
export const realReturn = (v: EconomyView, e: Economy): number => v.marketRate - e.inflation;


