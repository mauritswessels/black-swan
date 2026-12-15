/**
 * The Pacific war (version 1.10): Japan against America, the British Empire and the Dutch, in
 * Story mode.
 *
 *   Indochina     September 1940 and July 1941: Japan moves into French Indochina, by agreement
 *                 with the government at Vichy. The north closed China's railway to the sea; the
 *                 south put Japanese bombers within reach of Malaya and the East Indies.
 *   The embargo   1 August 1941: the United States stops selling Japan oil, and the Dutch and
 *                 the British follow. Japan bought about 80% of its oil from America.
 *   The oil clock Japan's oil reserve, in months of its wartime needs (PacificState.oil). Before
 *                 the embargo Japan buys what it needs and stockpiles; after it, only its own
 *                 small wells and whatever the East Indies send can refill the tanks, and
 *                 American submarines sink the tankers on the way (japanOil). When the reserve
 *                 runs dry Japan's fleet stays in port and its army fights short of fuel.
 *   The southern  7 December 1941: if the embargo holds, an AI Japan strikes Pearl Harbor and
 *   attack        goes to war with America, Britain and the Dutch at once, and lands in Malaya,
 *                 the Philippines, Borneo and the East Indies (operations.ts). Siam lets the
 *                 Japanese through and joins them. A player Japan decides (story.ts events), and
 *                 whenever Japan goes to war with America the first blow at Pearl Harbor is a
 *                 surprise (pearlRaid).
 *   Garrisons     In 1941 Britain, America and the Dutch reinforce their Asian colonies, and the
 *                 Indian Army grows during the war. The Dutch government in exile in London keeps
 *                 the East Indies in the war after the Netherlands fell in 1940 (exile).
 *   The road back The American island hopping and the Australian landings are planned operations
 *                 (operations.ts). An AI Japan garrisons its island perimeter (GARRISONS).
 *   The end       Three months after Germany's surrender the Soviet Union attacks Manchuria, as
 *                 promised at Yalta. Japan surrenders when its war is plainly lost: its outer
 *                 islands taken, its oil gone, its last ally beaten and the Soviet Union in the
 *                 war (surrenderScore). The atomic bombs are not something a player can order.
 *
 * A game saved before 1.10 has no Pacific state and keeps the Pearl Harbor of 1.9, told in the
 * news only (america.ts). Pure TypeScript with no UI.
 */
import { americaAwake, AMERICA, axisDeclares, dayOf, US } from './america';
import { addPact, alive, allied, between, capitulate, dropPacts, endWar, governmentOf, hasPact, note, shift, startWar, type DipDraft } from './diplomacy';
import { EUROPE_SIZE, OUTPOST, partsOf, PROVINCES } from './map';
import { convoyRoute } from './navy';
import { COAST, ZONE_INDEX, ZONES, type SeaPicture } from './sea';
import type { Fleet, Order, StoryState, Unit, World } from './types';
import { warKey } from './war';
import { isHuman } from './players';

export const JP = 'Japan';
const UK = 'United Kingdom';
const NL = 'Netherlands';

/** The real dates. */
export const PACIFIC = {
  /** The American fleet moves from California to Pearl Harbor. */
  pearlBase: '1940-05-07',
  /** Japanese troops enter northern Indochina. */
  tonkin: '1940-09-22',
  /** And the south. */
  indochina: '1941-07-28',
  /** USAFFE is formed in the Philippines; Malaya and the East Indies are reinforced. */
  garrisons: '1941-07-26',
  /** America stops selling oil to Japan. */
  embargo: '1941-08-01',
  strike: AMERICA.pearlHarbor,
  /** Siam lets the Japanese through on the day of the attack (and signs an alliance on 21 December), and declares war on Britain and America in January. */
  siam: '1941-12-08',
  siamWar: '1942-01-25',
  /** Yalta: the Soviet Union promises to attack Japan three months after Germany's defeat. */
  yalta: '1945-02-11',
};
/** Days after Germany's surrender that the Soviet Union attacks Manchuria (Yalta: "two or three months"). */
export const SOVIET_DELAY = 90;
/** Soviet divisions that go east along the railway in the months after Germany's surrender (about 40 really did). */
export const SOVIET_TRANSFER = 30;

/** Japan's oil, in months of its wartime needs. */
export const OIL = {
  /** In the tanks on 1 January 1936, and the most Japan stockpiles (about two years of peacetime use by 1941). */
  start: 8,
  cap: 18,
  /** Bought for the stockpile each month before the embargo. */
  stockpile: 0.15,
  /** Used each month: at peace, fighting China only, and in the war with America and Britain. */
  peace: 0.4,
  china: 0.6,
  war: 1,
  /** Japan's own wells and its synthetic oil. */
  home: 0.1,
};
/** The oil fields of the East Indies and Burma, as shares of Japan's wartime needs at full output. */
export const OIL_FIELDS: Record<string, number> = { 'Southern Sumatra': 0.4, 'Northern Sumatra': 0.1, 'Eastern Borneo': 0.25, 'British Borneo': 0.1, 'Upper Burma': 0.05 };
/** The wells were wrecked before the Japanese got there: output starts at this share and rises each month by `rise`. */
export const OIL_REPAIR = { start: 0.15, rise: 0.08 };
/** The tankers' way home: through the South China Sea and the East China Sea. */
const OIL_ROUTE = ['java', 'southchina', 'eastchina', 'japanwaters'].map((z) => ZONE_INDEX[z]);
/** Japan's army without fuel: its divisions fight at this share. */
export const NO_OIL = { attack: 0.8, defence: 0.9 };

/** Pearl Harbor: the share of the battleships and escorts in Hawaiian waters put out of action, and of the aircraft on Hawaii and Luzon. The carriers were at sea. */
export const PEARL = { capital: 0.6, escort: 0.15, wings: 0.6, philippines: 0.5 };
/** The Allies in Asia in the first weeks after the attack. */
export const SOUTH_SURPRISE = { days: 45, power: 0.75 };

/** What the Pacific war remembers (StoryState.pacific). */
export interface PacificState {
  /** Months of oil in Japan's tanks. */
  oil: number;
  /** The day America stopped selling Japan oil, or null. */
  embargo: number | null;
  /** How far the wrecked oil fields Japan holds are back in production, 0 to 1. */
  indies: number;
  /** The day of Pearl Harbor. */
  pearl?: number;
  /** The day Germany surrendered, as first seen here. */
  germanyFell?: number;
  /** Governments in exile that fight on from their colonies (the Dutch, from London). */
  exiled: string[];
  /** Last month's oil for Japan, in months of wartime needs. */
  month?: { home: number; bought: number; indies: number; sunk: number; used: number };
}
export const startPacific = (): PacificState => ({ oil: OIL.start, embargo: null, indies: 0, exiled: [] });
export const clonePacific = (p: PacificState): PacificState => ({ ...p, exiled: [...p.exiled] });

type PacView = Pick<World, 'mode'> & { asleep?: string[]; capitulated: string[]; story: StoryState };
/** Is the Pacific war running in this game? Story mode with America awake, in a game begun in 1.10 or later. */
export const pacificOn = (w: PacView): boolean => americaAwake(w) && !!w.story.pacific && !w.asleep?.includes(JP);

const P = (name: string): number => PROVINCES.find((p) => p.name === name)!.id;
const fighting = (w: Pick<World, 'wars'>, a: string, b: string): boolean => w.wars.includes(warKey(a, b));
const since = (w: Pick<World, 'day' | 'startDate'>, date: string): boolean => w.day >= dayOf(w.startDate, date);
const fired = (w: { story: StoryState }, id: string): boolean => w.story.fired.includes(id);
const fire = (d: DipDraft, id: string): void => {
  if (!d.story.fired.includes(id)) d.story.fired = [...d.story.fired, id];
};
const pac = (d: { story: StoryState }): PacificState => d.story.pacific!;

/** The enemies of Japan in the Pacific: those its army may fight only where it really did (operations.ts reachOf). */
export const SOUTH_FOES = [UK, US, NL, 'Australia', 'New Zealand'];

// ---------- Indochina ----------

const TONKIN = ['Tonkin'];
const SOUTH_INDOCHINA = ['Annam', 'Cochinchina', 'Cambodia', 'Laos'];
/** Japanese troops move in, by agreement: the land stays French, the Japanese army holds it. */
function enterIndochina(d: DipDraft, names: string[], id: string, news: string): void {
  const fr = 'France';
  // Only with a France that has signed an armistice (or is gone), and not one led by a player.
  if (!(d.story.armistice.includes(fr) || d.capitulated.includes(fr)) || isHuman(d, fr) || fighting(d, fr, JP)) return;
  fire(d, id);
  let n = 0;
  for (const p of names.map(P)) if (d.controller[p] === fr) (d.controller[p] = JP), n++;
  if (n) note(d, 'crisis', news, [JP, fr]);
}

// ---------- the embargo and the oil clock ----------

/** America (and the Dutch and British with it) stops selling oil to Japan. */
export function embargo(d: DipDraft): void {
  const s = pac(d);
  if (s.embargo !== null) return;
  s.embargo = d.day;
  shift(d.diplomacy, US, JP, -20);
  shift(d.diplomacy, UK, JP, -10);
  note(d, 'crisis', `The United States freezes Japan's money and stops selling it oil, and the British and the Dutch follow. Japan has oil for about ${Math.round(s.oil)} months`, [US, JP]);
}

/** Oil Japan burns in a month. */
export const oilNeed = (w: Pick<World, 'wars'>): number => (SOUTH_FOES.some((x) => fighting(w, JP, x)) ? OIL.war : w.wars.some((k) => k.split('|').includes(JP)) ? OIL.china : OIL.peace);

/**
 * Once a month: Japan's oil. Before the embargo it buys what it needs and stockpiles up to OIL.cap.
 * After it, its own wells and the East Indies fields it holds refill the tanks, less what
 * submarines and blockade sink on the way home. With the tanks empty its army fights short of fuel.
 */
export function japanOil(d: DipDraft & Pick<World, 'fleets'>, sea: SeaPicture, friends: Map<string, Set<string>>): void {
  if (!pacificOn(d) || !alive(d, JP)) return;
  const s = pac(d);
  const used = oilNeed(d);
  const bought = s.embargo === null ? Math.max(0, used - OIL.home) + (s.oil < OIL.cap ? OIL.stockpile : 0) : 0;
  let fields = 0;
  for (const [name, share] of Object.entries(OIL_FIELDS)) if (d.controller[P(name)] === JP) fields += share;
  s.indies = fields > 0 ? Math.min(1, Math.max(OIL_REPAIR.start, s.indies + OIL_REPAIR.rise)) : 0;
  const shipped = fields * s.indies;
  const lost = shipped > 0 ? convoyRoute({ fleets: d.fleets, wars: d.wars, day: d.day, economies: d.economies }, sea, friends, JP, OIL_ROUTE).lost : 0;
  const indies = shipped * (1 - lost);
  s.oil = Math.max(0, Math.min(OIL.cap, s.oil + OIL.home + bought + indies - used));
  s.month = { home: OIL.home, bought, indies, sunk: shipped - indies, used };
  if (s.oil <= 0 && SOUTH_FOES.some((x) => fighting(d, JP, x))) {
    d.story.effects = [...d.story.effects.filter((x) => !(x.id === 'no-oil' && x.country === JP)), { id: 'no-oil', country: JP, until: d.day + 31, attack: NO_OIL.attack, defence: NO_OIL.defence, why: 'its oil has run out: no fuel for trucks, tanks or aircraft' }];
    if (!fired(d, 'japan-oil-gone')) {
      fire(d, 'japan-oil-gone');
      note(d, 'crisis', 'Japan has run out of oil. Its warships stay in harbour and its aircraft are grounded for want of fuel', [JP]);
    }
  }
}

/** Japan's fleet stays in port: no fuel (aiForces.ts). */
export const japanDry = (w: PacView): boolean => pacificOn(w) && (w.story.pacific?.oil ?? 1) <= 0;

// ---------- 1941: the garrisons and the Dutch in exile ----------

/** Divisions sent to Asia in 1941: [owner, province, divisions]. Colonial and Indian troops, at three quarters strength. */
export const GARRISON_1941: [string, string, number][] = [
  [UK, 'Malaya', 3], [UK, 'Hong Kong', 1], [UK, 'Lower Burma', 1], [UK, 'Upper Burma', 1], [UK, 'Bengal', 2],
  ['Australia', 'Malaya', 1], ['Australia', 'Papua', 1],
  [US, 'Luzon', 3], [US, 'Visayas', 1], [US, 'Hawaii', 2],
  [NL, 'Western Java', 2], [NL, 'Southern Sumatra', 1], [NL, 'Eastern Borneo', 1],
];
/**
 * The Indian Army grows during the war: one more division in India every INDIA.every days while Britain fights Japan, up to INDIA.max in India and Burma.
 * (1.11: was one every 90 days up to 10. Fourteenth Army had about 16 divisions in 1944 and 1945, and Britain never got Burma back before.)
 */
export const INDIA = { every: 60, max: 16, at: ['Bengal', 'Assam', 'Bihar and Orissa'] };

const addUnit = (d: DipDraft, owner: string, at: number, strength = 75): Unit => {
  const u: Unit = { id: d.nextUnitId++, owner, type: 'infantry', at, strength, organisation: 70, path: [], progress: 0, dugIn: 5, supply: 1 };
  d.units.push(u);
  return u;
};

/**
 * The Dutch government in exile: the Netherlands surrendered in May 1940, but its government went
 * to London and the East Indies, with their colonial army, fought on. A country that has
 * surrendered at home and still holds colonies comes back into the game for them alone: it runs no
 * economy (world.ts), and gives up again if it loses them all.
 */
export function exile(d: DipDraft, name: string): boolean {
  if (!d.capitulated.includes(name)) return false;
  if (!PROVINCES.some((p) => OUTPOST[p.id] && p.owner === name && d.controller[p.id] === name)) return false;
  d.capitulated = d.capitulated.filter((x) => x !== name);
  const s = pac(d);
  if (!s.exiled.includes(name)) s.exiled = [...s.exiled, name];
  if (alive(d, UK) && !allied(d.diplomacy, UK, name)) addPact(d, 'alliance', UK, name);
  note(d, 'government', `The ${name === NL ? 'Dutch' : name} government in exile in London keeps its colonies in the war`, [name]);
  return true;
}

/** Is this country a government in exile, fighting from its colonies (no economy of its own)? */
export const exiled = (w: { story: StoryState }, name: string): boolean => !!w.story.pacific?.exiled.includes(name);

/** A government in exile that has lost its last colony gives up again; one whose homeland is free is itself again. */
function exileEnds(d: DipDraft): void {
  const s = pac(d);
  for (const name of [...s.exiled]) {
    const capital = PROVINCES.find((p) => p.capital && p.owner === name);
    if (capital && d.controller[capital.id] === name) {
      s.exiled = s.exiled.filter((x) => x !== name);
      continue;
    }
    if (PROVINCES.some((p) => d.controller[p.id] === name)) continue;
    s.exiled = s.exiled.filter((x) => x !== name);
    const conqueror = d.diplomacy.conquered[name];
    const enemies = d.wars.filter((k) => k.split('|').includes(name)).map((k) => k.split('|').find((x) => x !== name)!);
    if (!enemies.length) {
      // No war left to lose: it simply goes back to being a government without a country.
      d.capitulated = [...d.capitulated, name];
      continue;
    }
    capitulate(d, name, enemies.sort()[0]);
    // Its homeland is still Germany's to give back when Germany is beaten.
    if (conqueror) d.diplomacy.conquered[name] = conqueror;
  }
}

function garrisons(d: DipDraft): void {
  fire(d, 'pacific-garrisons');
  exile(d, NL);
  const sent: string[] = [];
  for (const [owner, place, n] of GARRISON_1941) {
    const p = P(place);
    if (!alive(d, owner) || d.controller[p] !== owner) continue;
    for (let i = 0; i < n; i++) addUnit(d, owner, p);
    if (!sent.includes(owner)) sent.push(owner);
  }
  if (sent.length) note(d, 'info', 'With war with Japan in the air, Britain, America and the Dutch reinforce Malaya, Burma, the Philippines and the East Indies', sent);
}

function indianArmy(d: DipDraft): void {
  if (isHuman(d, UK) || !alive(d, UK) || !fighting(d, UK, JP)) return;
  const asia = new Set(['Bengal', 'Assam', 'Bihar and Orissa', 'Upper Burma', 'Lower Burma', 'United Provinces', 'Madras', 'Ceylon'].map(P));
  if (d.units.filter((u) => u.owner === UK && asia.has(u.at)).length >= INDIA.max) return;
  const at = INDIA.at.map(P).find((p) => d.controller[p] === UK);
  if (at === undefined) return;
  addUnit(d, UK, at, 85);
  if (!fired(d, 'indian-army')) {
    fire(d, 'indian-army');
    note(d, 'info', 'The Indian Army, the largest volunteer army in history, sends new divisions to the Burma front', [UK]);
  }
}

/** Where an AI Japan's Southern Army gathers, and how many divisions: about eleven divisions really made the southern attack. */
export const SOUTHERN_ARMY: [string, number][] = [['Formosa', 4], ['Hainan', 2], ['Cochinchina', 3], ['Kyūshū', 3]];

/** Divisions taken from the war in China for the southern attack. */
function southernArmy(d: DipDraft): void {
  fire(d, 'southern-army');
  if (isHuman(d, JP)) return;
  const going = d.units
    .filter((u) => u.owner === JP && PROVINCES[u.at].owner === 'China' && !u.path.length && !u.sea && !u.landing && u.organisation >= 50)
    .sort((a, b) => b.organisation - a.organisation || a.id - b.id);
  let n = 0;
  const places = SOUTHERN_ARMY.filter(([place]) => d.controller[P(place)] === JP);
  const total = SOUTHERN_ARMY.reduce((a, [, k]) => a + k, 0);
  const held = places.reduce((a, [, k]) => a + k, 0);
  for (const [place, k0] of places) {
    const at = P(place);
    // Where a gathering place is not Japan's (Hainan, in a war that went differently), its divisions go to the others.
    const k = Math.round((k0 * total) / Math.max(1, held));
    for (let i = 0; i < k && n < going.length; i++, n++) {
      const u = going[n];
      u.at = at;
      u.path = [];
      u.progress = 0;
      u.dugIn = 0;
      u.via = undefined;
    }
  }
  if (n) note(d, 'info', `Japan forms its Southern Army: ${n} divisions leave China for Formosa, Hainan and Indochina`, [JP]);
}

// ---------- 7 December 1941 ----------

/**
 * The blow at Pearl Harbor, the first time Japan is at war with America: the battleships in
 * Hawaiian waters and the aircraft on Hawaii and in the Philippines are hit; the carriers were at
 * sea. America is united by it (economy.ts AMERICAN_OPINION), and the Allies in Asia are caught
 * off guard for the first weeks.
 */
export function pearlRaid(d: DipDraft & Partial<Pick<World, 'fleets' | 'wings'>>): void {
  if (fired(d, 'pearl-harbor')) return;
  fire(d, 'pearl-harbor');
  pac(d).pearl = d.day;
  shift(d.diplomacy, US, JP, -60);
  for (const f of d.fleets ?? []) {
    if (f.owner !== US || f.zone !== 'hawaii') continue;
    f.ships = { ...f.ships, capital: f.ships.capital * (1 - PEARL.capital), escort: f.ships.escort * (1 - PEARL.escort) };
  }
  for (const x of d.wings ?? []) {
    if (x.owner !== US) continue;
    if (x.base === P('Hawaii')) x.strength *= 1 - PEARL.wings;
    else if (x.base === P('Luzon')) x.strength *= 1 - PEARL.philippines;
  }
  for (const name of [US, NL]) if (alive(d, name)) d.story.effects = [...d.story.effects.filter((x) => !(x.id === 'surprise' && x.country === name)), { id: 'surprise', country: name, until: d.day + SOUTH_SURPRISE.days, attack: SOUTH_SURPRISE.power, defence: SOUTH_SURPRISE.power, why: 'caught off guard by the Japanese attack of December 1941' }];
  note(d, 'crisis', 'Japanese carrier aircraft attack the American fleet at Pearl Harbor: battleships are sunk at their moorings, but the carriers are at sea. "A date which will live in infamy": America is at war', [JP, US]);
}

/** Japan goes to war with America, Britain and the Dutch on the same morning. */
export function southernAttack(d: DipDraft & Partial<Pick<World, 'fleets' | 'wings' | 'nextForceId'>>): void {
  if (fired(d, 'southern-attack') || !alive(d, JP)) return;
  fire(d, 'southern-attack');
  const why = 'the oil embargo, and America\'s demand that Japan leave China';
  for (const on of [UK, NL, US]) {
    if (!alive(d, on) || fighting(d, JP, on)) continue;
    d.diplomacy.causes.push({ by: JP, on, until: d.day + 30, why });
    startWar(d, JP, on, 'attack');
  }
  pearlRaid(d);
  // (It gathered in November; here it sails on the day, so that the army commander does not send it back to China first.)
  southernArmy(d);
  // The fleet divides: the carriers for the Pearl Harbor strike and then the south, a southern force to cover the landings.
  if (d.fleets && d.nextForceId !== undefined && !isHuman(d, JP)) {
    const main = d.fleets.filter((f) => f.owner === JP && f.zone === 'japanwaters').sort((a, b) => b.ships.capital + b.ships.carrier - (a.ships.capital + a.ships.carrier) || a.id - b.id)[0];
    if (main) {
      const split = (name: string, zone: string, ships: Partial<Fleet['ships']>): void => {
        const take = { capital: Math.min(main.ships.capital, ships.capital ?? 0), escort: Math.min(main.ships.escort, ships.escort ?? 0), submarine: 0, carrier: Math.min(main.ships.carrier, ships.carrier ?? 0) };
        if (take.capital + take.escort + take.carrier < 0.5) return;
        main.ships = { ...main.ships, capital: main.ships.capital - take.capital, escort: main.ships.escort - take.escort, carrier: main.ships.carrier - take.carrier };
        d.fleets!.push({ id: d.nextForceId!++, owner: JP, name, zone, mission: 'patrol', ships: take, arrives: d.day + 3 });
      };
      split('Southern Force', 'southchina', { capital: 2, escort: 5 });
      split('Mobile Force', 'philippine', { carrier: 99, escort: 4 });
    }
  }
}

// ---------- 1945 ----------

/** The outer islands whose loss told Japan's leaders the war was lost, and what each counts for. */
export const LOST_ISLANDS: [string, number][] = [['Mariana Islands', 1], ['Luzon', 1], ['Bonin Islands', 1], ['Okinawa', 1]];
/** Japan surrenders at this score with the Soviet Union in the war, or at SURRENDER_ALONE without it. */
export const SURRENDER_AT = 3;
/**
 * Without the Soviet Union in the war it takes more (1.11, was 6): the outer islands, empty tanks
 * and Germany beaten were not enough. Japan's leaders still hoped to bleed an invasion of the home
 * islands and to bargain through Moscow until the Soviet declaration of war in August 1945.
 */
export const SURRENDER_ALONE = 7;

/**
 * How lost Japan's war looks: a point for each outer island gone (LOST_ISLANDS), one for empty oil
 * tanks, one for Germany's surrender, two for an enemy on the home islands.
 */
export function surrenderScore(w: Pick<World, 'controller' | 'capitulated'> & { story: StoryState }): number {
  let score = 0;
  for (const [name, n] of LOST_ISLANDS) if (w.controller[P(name)] !== JP) score += n;
  if ((w.story.pacific?.oil ?? 1) <= 0) score += 1;
  if (w.capitulated.includes('Germany')) score += 1;
  if (PROVINCES.some((p) => p.owner === JP && !OUTPOST[p.id] && HOME_ISLANDS.has(p.id) && w.controller[p.id] !== JP)) score += 2;
  return score;
}
const HOME_ISLANDS = new Set(['Hokkaidō', 'Tōhoku', 'Kantō', 'Chūbu', 'Kansai', 'Chūgoku', 'Shikoku', 'Kyūshū'].map(P));

/** Japan accepts the Allies' terms. The victor named is the country it fought hardest, America. */
function japanSurrenders(d: DipDraft): void {
  fire(d, 'japan-surrenders');
  const victor = alive(d, US) && fighting(d, JP, US) ? US : d.wars.filter((k) => k.split('|').includes(JP)).map((k) => k.split('|').find((x) => x !== JP)!).sort()[0];
  if (!victor) return;
  note(d, 'crisis', 'The Emperor tells his people that Japan must "endure the unendurable": Japan accepts the Allies\' terms', [JP, victor]);
  capitulate(d, JP, victor);
  // Siam makes peace, and hands back the British land Japan had given it.
  const siam = 'Siam';
  if (alive(d, siam) && !isHuman(d, siam)) {
    let back = false;
    for (const p of PROVINCES) if (d.controller[p.id] === siam && p.owner !== siam && alive(d, d.owner[p.id]) && fighting(d, siam, d.owner[p.id])) (d.controller[p.id] = d.owner[p.id]), (back = true);
    for (const k of d.wars.filter((x) => x.split('|').includes(siam))) {
      const other = k.split('|').find((x) => x !== siam)!;
      endWar(d, siam, other, 'white');
    }
    if (back) note(d, 'peace', 'Siam makes peace with the Allies and gives back the land it took in Malaya and Burma', [siam]);
  }
}

/** The Soviet divisions that go east once Germany is beaten, to the borders of Manchukuo. */
function sovietGoesEast(d: DipDraft): void {
  const name = 'Soviet Union';
  fire(d, 'soviets-east');
  if (isHuman(d, name) || !alive(d, name)) return;
  const posts = ['Primorye', 'Khabarovsk', 'Chita', 'Eastern Mongolia'].map(P).filter((p) => d.controller[p] === name || (d.controller[p] === 'Mongolia' && allied(d.diplomacy, name, 'Mongolia')));
  if (!posts.length) return;
  const going = d.units
    .filter((u) => u.owner === name && u.at < EUROPE_SIZE && !u.path.length && !u.sea && !u.landing && u.organisation >= 50)
    .sort((a, b) => b.organisation - a.organisation || a.id - b.id)
    .slice(0, SOVIET_TRANSFER);
  going.forEach((u, i) => {
    u.at = posts[i % posts.length];
    u.path = [];
    u.progress = 0;
    u.dugIn = 0;
    u.via = undefined;
  });
  if (going.length) note(d, 'info', `${going.length} Soviet divisions travel east along the Trans-Siberian railway to the borders of Manchukuo`, [name]);
}

/** The Soviet Union keeps its promise of Yalta: war with Japan, three months after Germany's surrender. */
function manchuria(d: DipDraft): void {
  const name = 'Soviet Union';
  fire(d, 'manchuria');
  if (isHuman(d, name) || !alive(d, name) || governmentOf(d, name) !== 'communist' || fighting(d, name, JP)) return;
  if (hasPact(d.diplomacy, 'nonAggression', name, JP)) {
    dropPacts(d, (p) => p.kind === 'nonAggression' && between(name, JP)(p));
    note(d, 'pact', 'The Soviet Union renounces its neutrality pact with Japan', [name, JP]);
  }
  d.diplomacy.causes.push({ by: name, on: JP, until: d.day + 30, why: 'its promise to its allies at Yalta' });
  startWar(d, name, JP, 'attack');
  if (alive(d, 'Manchukuo') && !fighting(d, name, 'Manchukuo')) {
    d.diplomacy.causes.push({ by: name, on: 'Manchukuo', until: d.day + 30, why: 'its promise to its allies at Yalta' });
    startWar(d, name, 'Manchukuo', 'attack');
  }
}

// ---------- one day ----------

/**
 * The day's Pacific war: Indochina, the embargo, the garrisons, the southern attack for an AI
 * Japan, Siam, the governments in exile, the Indian Army, and in 1945 the Soviet attack and
 * Japan's surrender. Decisions for a player are story events (story.ts).
 */
export function runPacific(d: DipDraft & Partial<Pick<World, 'fleets' | 'wings' | 'nextForceId'>>, monthEnd: boolean): void {
  if (!pacificOn(d)) return;
  const s = pac(d);
  const on = (date: string): boolean => since(d, date);
  const jpAlive = alive(d, JP) && governmentOf(d, JP) === 'authoritarian';
  if (s.germanyFell === undefined && d.capitulated.includes('Germany')) s.germanyFell = d.day;

  if (jpAlive && on(PACIFIC.tonkin) && !fired(d, 'indochina-north')) enterIndochina(d, TONKIN, 'indochina-north', 'Japanese troops enter northern Indochina, by agreement with the French government at Vichy: China\'s railway to the sea is closed');
  if (jpAlive && on(PACIFIC.indochina) && !fired(d, 'indochina-south')) enterIndochina(d, SOUTH_INDOCHINA, 'indochina-south', 'Japanese troops occupy southern Indochina, within bombing range of Malaya, the Philippines and the East Indies');
  // The American fleet moves forward to Hawaii, to keep Japan in check.
  if (on(PACIFIC.pearlBase) && !fired(d, 'pearl-base')) {
    fire(d, 'pearl-base');
    if (!isHuman(d, US)) for (const f of d.fleets ?? []) if (f.owner === US && f.zone === 'westcoast' && f.ships.capital + f.ships.carrier >= 1) (f.zone = 'hawaii'), (f.arrives = d.day + 7);
  }
  // The embargo: an AI America stops the oil when Japan moves south (a player America decides, story.ts).
  if (jpAlive && on(PACIFIC.embargo) && s.embargo === null && !isHuman(d, US) && alive(d, US) && (fighting(d, JP, 'China') || fired(d, 'indochina-south'))) embargo(d);
  if (jpAlive && on(PACIFIC.garrisons) && !fired(d, 'pacific-garrisons') && !fighting(d, JP, US)) garrisons(d);
  // The southern attack, for an AI Japan whose oil has been cut off.
  if (jpAlive && on(PACIFIC.strike) && !isHuman(d, JP) && s.embargo !== null && !fighting(d, JP, US)) southernAttack(d);
  // A player Japan that goes to war with America gets the surprise of the first blow all the same.
  if (fighting(d, JP, US) && !fired(d, 'pearl-harbor')) pearlRaid(d);
  // Germany and Italy declare war on America four days after Pearl Harbor (america.ts pearlHarbor).
  // Siam lets the Japanese through, and then joins them.
  const siam = 'Siam';
  if (fired(d, 'southern-attack') && on(PACIFIC.siam) && !isHuman(d, siam) && alive(d, siam) && alive(d, JP) && !allied(d.diplomacy, JP, siam) && !fired(d, 'siam-ally')) {
    fire(d, 'siam-ally');
    addPact(d, 'alliance', JP, siam);
    note(d, 'pact', 'Siam signs an alliance with Japan and lets its armies through to Malaya and Burma', [siam, JP]);
  }
  if (fired(d, 'siam-ally') && on(PACIFIC.siamWar) && !fired(d, 'siam-war') && alive(d, siam) && allied(d.diplomacy, JP, siam)) {
    fire(d, 'siam-war');
    for (const on2 of [UK, US]) if (alive(d, on2) && fighting(d, JP, on2) && !fighting(d, siam, on2)) {
      d.diplomacy.causes.push({ by: siam, on: on2, until: d.day + 30, why: 'its alliance with Japan' });
      startWar(d, siam, on2, 'attack');
    }
  }
  if (s.exiled.length) exileEnds(d);
  if (monthEnd && d.day % INDIA.every < 31) indianArmy(d);

  // 1945: the Soviet Union in the east, and the end.
  if (s.germanyFell !== undefined && jpAlive) {
    const attack = Math.max(dayOf(d.startDate, PACIFIC.yalta), s.germanyFell) + SOVIET_DELAY;
    if (!fired(d, 'soviets-east') && d.day >= attack - 60) sovietGoesEast(d);
    if (!fired(d, 'manchuria') && d.day >= attack && fighting(d, JP, US)) manchuria(d);
  }
  if (jpAlive && !fired(d, 'japan-surrenders') && SOUTH_FOES.some((x) => fighting(d, JP, x))) {
    const score = surrenderScore(d);
    const soviets = fighting(d, JP, 'Soviet Union');
    if ((soviets && score >= SURRENDER_AT) || score >= SURRENDER_ALONE) japanSurrenders(d);
  }
}


// ---------- an AI Japan's island garrisons ----------

/** The islands an AI Japan garrisons once it is at war with America, and with how many divisions. */
export const GARRISONS: Record<string, number> = {
  'Marshall Islands': 1, 'Caroline Islands': 1, 'Mariana Islands': 2, Palau: 1, 'Bonin Islands': 1, Okinawa: 3, 'Gilbert Islands': 1, 'Wake Island': 1, Guam: 1,
  'New Britain': 2, 'Solomon Islands': 1, Luzon: 3, Visayas: 1, Mindanao: 1, 'Western Java': 2, 'Eastern Java': 1, 'Southern Sumatra': 1, 'Northern Sumatra': 1, Celebes: 1, Formosa: 1,
};
const GARRISON_IDS: [number, number][] = Object.entries(GARRISONS).map(([n, k]) => [P(n), k]);

/** Divisions an AI country keeps in a province of its island perimeter: the army commander does not ship them away (aiForces.ts seaOrders). */
export function keepAt(w: Pick<World, 'mode' | 'players' | 'controller' | 'wars'> & { asleep?: string[]; capitulated: string[]; story: StoryState }, country: string, province: number): number {
  if (country !== JP || isHuman(w, JP) || !pacificOn(w) || !SOUTH_FOES.some((x) => fighting(w, JP, x))) return 0;
  for (const [p, n] of GARRISON_IDS) if (p === province) return w.controller[p] === JP ? n : 0;
  return 0;
}

/**
 * An AI Japan's orders for its island garrisons: divisions from the home islands sail to every
 * island of the perimeter it holds with fewer than its garrison, a few a day.
 */
export function garrisonOrders(w: World, sea: SeaPicture): Order[] {
  if (isHuman(w, JP) || !pacificOn(w) || !alive(w, JP) || !SOUTH_FOES.some((x) => fighting(w, JP, x))) return [];
  const count = new Map<number, number>();
  for (const u of w.units) if (u.owner === JP) {
    const at = u.sea && !u.sea.landing ? u.sea.to : u.at;
    count.set(at, (count.get(at) ?? 0) + 1);
  }
  const home = w.units
    .filter((u) => u.owner === JP && HOME_ISLANDS.has(u.at) && !u.path.length && !u.sea && !u.landing && u.organisation >= 50)
    .sort((a, b) => b.id - a.id);
  const homeCount = new Map<number, number>();
  for (const u of home) homeCount.set(u.at, (homeCount.get(u.at) ?? 0) + 1);
  const orders: Order[] = [];
  for (const [p, n] of GARRISON_IDS) {
    if (orders.length >= 3) break;
    if (w.controller[p] !== JP || (count.get(p) ?? 0) >= n || !COAST[p].some((z) => sea.status(JP, z) !== 'enemy')) continue;
    const u = home.find((x) => (homeCount.get(x.at) ?? 0) > 1 && !orders.some((o) => o.type === 'ship' && o.unit === x.id));
    if (!u) break;
    homeCount.set(u.at, homeCount.get(u.at)! - 1);
    count.set(p, (count.get(p) ?? 0) + 1);
    orders.push({ type: 'ship', unit: u.id, to: p });
  }
  return orders;
}

/** For the screens: Japan's oil in words. */
export const oilWords = (s: PacificState): string => (s.oil <= 0 ? 'none left' : `${s.oil.toFixed(1)} months`);
/** Zone names on the tankers' way home, for the screens. */
export const oilRoute = (): string[] => OIL_ROUTE.map((z) => ZONES[z].name);
export { partsOf };
