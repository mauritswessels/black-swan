/** The shapes of data in the game engine. Plain objects only, so the world saves as JSON. */

export type Terrain = 'plains' | 'forest' | 'hills' | 'mountains' | 'marsh' | 'desert';
export type Government = 'democracy' | 'authoritarian' | 'fascist' | 'communist';
/** Paratroopers (airborne) need the Airborne forces technology (research.ts) and can drop behind the enemy's line (strike.ts). */
export type UnitType = 'infantry' | 'armour' | 'artillery' | 'airborne';
export type Mode = 'story' | 'freeForAll';
/**
 * Warships are counted by kind: capital ships (battleships and battlecruisers), escorts (cruisers
 * and destroyers), submarines, and (1.10) aircraft carriers. Before 1.10 the few carriers of Europe's
 * navies were counted as capital ships, and they still are.
 */
export type ShipKind = 'capital' | 'escort' | 'submarine' | 'carrier';
export type PlaneKind = 'fighter' | 'bomber';
/** Everything a production line can make: equipment for a division, aircraft for a wing, or a warship. */
export type LineKind = UnitType | PlaneKind | ShipKind;

/** One piece of the map. This never changes during a game, so it is not stored in saves. */
export interface Province {
  id: number;
  name: string;
  /** The country that held it on 1 January 1936. */
  owner: string;
  terrain: Terrain;
  /** [longitude, latitude] of its centre. */
  centre: [number, number];
  areaKm2: number;
  /** Ids of the provinces an army can walk to from here. */
  neighbours: number[];
  victoryPoints: number;
  /** The main city, if it has a notable one. */
  city: string | null;
  capital: boolean;
}

export interface Country {
  /** The country's name, also used as its id. */
  name: string;
  adjective: string;
  government: Government;
  /** One of the six countries you can play in Story mode. */
  major: boolean;
  /** A three-letter code for map counters, e.g. FRA. */
  tag: string;
  /** Divisions at the start: [infantry, armour, artillery]. Rough peacetime figures for 1936. */
  startArmy: [number, number, number];
  /** Factories, people and raw materials at the start (see countries.ts). */
  industry: Industry;
}

/**
 * What a fleet is doing in its sea zone:
 *   patrol  fight any enemy fleet, hold the zone and cover landings;
 *   escort  guard merchant convoys and hunt submarines;
 *   raid    avoid battle and sink the enemy's merchant ships;
 *   port    stay in harbour: safe, but it controls nothing.
 */
export type FleetMission = 'patrol' | 'escort' | 'raid' | 'port';

/** A group of warships in one sea zone. Ship counts can be fractions: 2.5 means two ships and one badly damaged. */
export interface Fleet {
  id: number;
  owner: string;
  name: string;
  /** The id of the sea zone it is in, or sailing to (see sea.ts). */
  zone: string;
  mission: FleetMission;
  ships: Record<ShipKind, number>;
  /** The day it arrives in `zone`. Until then it is at sea and does nothing. */
  arrives: number;
  /** A coastal province on its zone that it shells while a battle is fought there (navy.ts). Only a fleet on patrol shells. */
  target?: number;
}

/**
 * What an air wing is doing:
 *   superiority  fighters: win control of the sky over every province in range;
 *   ground       bombers: help the army in battles in range;
 *   strategic    bombers: bomb the enemy's factories in range;
 *   naval        bombers: attack enemy ships in the sea zones in range;
 *   scout        either kind: fly over `target` and report what is there and next to it;
 *   rest         stand down and repair.
 *
 * Fighters on superiority, bombers on ground support or strategic bombing may be aimed at one
 * province (`target`): they put everything into it (air.ts).
 */
export type WingMission = 'superiority' | 'ground' | 'strategic' | 'naval' | 'scout' | 'rest';

/** About a hundred aircraft of one kind, flying from one province. */
export interface Wing {
  id: number;
  owner: string;
  type: PlaneKind;
  /** The province its airfields are in. */
  base: number;
  mission: WingMission;
  /** Aircraft and crews, 0 to 100. */
  strength: number;
  /** The day it can fly again after moving to a new base. */
  ready: number;
  /** The one province it is aimed at, if any (air.ts). A scout always has one. */
  target?: number;
}

/** One line of news from the war at sea and in the air. */
export interface ForceEvent {
  id: number;
  day: number;
  kind: 'sea' | 'air' | 'landing';
  text: string;
  /** The countries it involves. */
  countries: string[];
  zone?: string;
  province?: number;
}

/** A country's economy on 1 January 1936, in rough figures scaled for play. */
export interface Industry {
  civ: number;
  mil: number;
  /** Millions of people. */
  population: number;
  /** Units of steel and oil produced a month. One military factory needs one steel. */
  steel: number;
  oil: number;
}

export type FactoryKind = 'civ' | 'mil';

/** One production line: military factories all making equipment for one kind of division. */
export interface Line {
  factories: number;
  /** 0.5 to 1. Rises the longer the line runs; new factories start at 0.5. */
  efficiency: number;
}

/** One month of a country's economy and home front, kept for the charts. */
export interface MonthRecord {
  day: number;
  /** Per cent a year. */
  inflation: number;
  priceLevel: number;
  /** Debt as a share of a year's output (1 = 100%). */
  debtRatio: number;
  treasury: number;
  /** Income minus spending for the month. */
  balance: number;
  stability: number;
  printed: number;
  borrowed: number;
  realGDP: number;
  shortage: number;
  warSupport: number;
}

/** What a country knows and what its research teams are working on (see research.ts). */
export interface ResearchState {
  /** One entry per research team: the id of the technology it is working on, or null. */
  slots: (string | null)[];
  /** Days of work done on unfinished technologies, by id. Kept when a team moves on. */
  progress: Record<string, number>;
  /** Ids of finished technologies. */
  done: string[];
}

/** A country's national plans (see plans.ts). */
export interface PlanState {
  /** The plan under way, or null. */
  active: string | null;
  daysDone: number;
  /** Ids of finished plans. */
  done: string[];
}

/** What made up last month's inflation, in points. They add up to the inflation rate. */
export interface InflationCauses {
  carry: number;
  expectations: number;
  printing: number;
  credit: number;
  growth: number;
  shortage: number;
}

/** Everything that changes inside one country: its economy, its home front, its research and its plans. Money is in millions at current prices. */
export interface Economy {
  /** The kind of government in power now. It starts as the country's 1936 government and can change when a government falls or a victor installs a new one. */
  government: Government;
  treasury: number;
  debt: number;
  /** Average interest rate on the debt, per cent a year. */
  debtRate: number;
  /** The money supply. */
  money: number;
  /** Prices compared with January 1936 = 100. */
  priceLevel: number;
  /** Per cent a year. */
  inflation: number;
  /** The inflation people expect, per cent a year. */
  expected: number;
  /** Share of output taken in tax, 0.1 to 0.6. */
  taxRate: number;
  /** Share of any shortfall you try to cover by selling bonds, 0 to 1. The rest is printed. */
  bondShare: number;
  rationing: boolean;
  /** Buy missing steel and oil abroad. */
  imports: boolean;
  /** 0 to 4: see CONSCRIPTION in economy.ts. */
  conscription: number;
  /** 0 to 100. */
  stability: number;
  /** How willing people are to fight and to make sacrifices, 0 to 100. */
  warSupport: number;
  /** The public's mood from recent battles, -15 to 15. Each battle won adds 2, each lost takes 2; it fades by a fifth a month. */
  mood: number;
  /** War weariness, 0 to 20. Rises half a point for each month at war and falls a point for each month of peace. */
  weariness: number;
  /** Months in a row with stability under 20. At three the government falls. */
  crisisMonths: number;
  /** How many governments have fallen since the start of the game. */
  governmentsFallen: number;
  research: ResearchState;
  plan: PlanState;
  /** Men available to recruit, in thousands. */
  manpower: number;
  /**
   * Men still to be called up under the current conscription law, in thousands: a wider law
   * brings them in over the following months (see CALL_UP_RATE). Saves from before 1.1 have none.
   */
  callUp?: number;
  /** Finished equipment waiting to be used, by kind: division-sets, wings of aircraft, or ships. */
  stock: Record<LineKind, number>;
  /**
   * Share of what the military factories make that is set aside for other countries (1.9: Cash and
   * Carry, then Lend-Lease, see america.ts), 0 to LEND_LEASE_MAX. Missing in older saves means none.
   */
  lendLease?: number;
  /** Equipment set aside for other countries and waiting for the next convoys, by kind. */
  aid?: Partial<Record<LineKind, number>>;
  lines: Record<LineKind, Line>;
  /** Share of the imports that have to come by sea which enemy raiders and blockade are sinking, 0 to 1 (see navy.ts). */
  blockade: number;
  /** Civilian factories set aside for construction. They only leave consumer goods while there is something to build. */
  constructionFactories: number;
  construction: { kind: FactoryKind; province: number; done: number }[];
  training: { type: UnitType; daysLeft: number }[];
  /** Running totals for the current month. */
  printedThisMonth: number;
  borrowedThisMonth: number;
  balanceThisMonth: number;
  moneyAtMonthStart: number;
  causes: InflationCauses;
  /** The last 120 months, oldest first. */
  history: MonthRecord[];
}

export interface Unit {
  id: number;
  owner: string;
  type: UnitType;
  /** Province it is standing in. */
  at: number;
  /** Men and equipment, 0 to 100. */
  strength: number;
  /** Readiness to fight, 0 to 100. */
  organisation: number;
  /** Provinces still to walk through, next one first. Empty when standing still. */
  path: number[];
  /** How far along the way to path[0], from 0 to 1. */
  progress: number;
  /** Days spent standing still, 0 to 10. Each day adds 2% to its defence (see combat.ts). */
  dugIn: number;
  /** How much of its daily supply arrived, from 0 (cut off) to 1 (all of it). */
  supply: number;
  /** Getting ready to go by sea to province `to`. `landing` means the far shore is in enemy hands. */
  sea?: { to: number; daysLeft: number; landing: boolean; strike?: number };
  /** It is storming a beach: its path leads across the sea, and it attacks at a disadvantage. */
  landing?: boolean;
  /** Paratroopers getting ready to drop on province `to` (strike.ts). */
  drop?: { to: number; daysLeft: number };
  /** Paratroopers who came down into a fight (with `landing`): they attack at 70%, cannot be called back, and are lost if the attack fails. */
  dropped?: boolean;
  /**
   * A deep attack (combat.ts): the division has pushed on through province `via`, where its side's
   * front line is past halfway, and now attacks or marches from there toward path[0]. It still
   * counts as standing in `at` (the province it set out from) until `via` is taken.
   */
  via?: number;
}

/**
 * A joint attack (strike.ts): land, sea and air timed to start on the same day. The fleets and
 * air wings get their orders at once; the divisions go when the fleets have arrived and the
 * wings are ready (and, for a landing, when the sea off the beach is yours).
 */
export interface Strike {
  id: number;
  owner: string;
  province: number;
  /** How the divisions go in: on foot, from the sea, or from the air. */
  how: 'land' | 'sea' | 'drop';
  units: number[];
  wings: number[];
  fleets: number[];
  /** The day it was ordered. */
  day: number;
}

/** A battle being fought right now for one province. */
export interface Battle {
  id: number;
  province: number;
  startDay: number;
  /** The countries attacking and defending, the one with most divisions first. */
  attackers: string[];
  defenders: string[];
  /** Every division that has taken part so far, by id. */
  attackerUnits: number[];
  defenderUnits: number[];
  /** Strength lost so far, in division-equivalents (100 points of strength = 1). */
  attackerLosses: number;
  defenderLosses: number;
  /** Divisions that surrendered because they had nowhere to retreat. */
  surrendered: number;
  /** Running totals used to explain the result afterwards (see combat.ts). */
  tally: BattleTally;
  /**
   * The front line: how far the attackers have got into the province, from 0 (still at the
   * border) to 100 (the far side). It moves every day by how the fighting went, and the
   * province changes hands when it reaches 100 (see combat.ts).
   */
  line: number;
  /** How far the line moved on the last day of fighting (negative: pushed back). */
  push: number;
  /** The river the attackers are crossing, if any. */
  river?: string;
}

/** Sums over the days of a battle. Dividing by `days` gives the averages. */
export interface BattleTally {
  days: number;
  /** Divisions in the fight each day. */
  attackerCount: number;
  defenderCount: number;
  /** The attackers' terrain multiplier (1 = open ground). */
  terrain: number;
  /** Supply multipliers, 0.5 to 1. */
  attackerSupply: number;
  defenderSupply: number;
  /** The defenders' dig-in multiplier after enemy artillery, 1 to 1.2. */
  dugIn: number;
  /** Directions the attack came from. */
  directions: number;
  /** Share of the attackers' hitting power that came from armour and from artillery. */
  armourShare: number;
  artilleryShare: number;
  /** How much research, plans and forts multiplied each side's hitting power (1 = not at all). */
  attackerEdge: number;
  defenderEdge: number;
  /** The attackers' multiplier from control of the sky: 1.15, 1 or 0.85 (the defenders get the opposite). */
  air: number;
  /** Share of the attacking divisions that came ashore from the sea. */
  landing: number;
  /** Share of the attackers' hitting power that came across a river (games saved before version 1.2 have none). */
  river?: number;
  /** Days fought in mud or snow. */
  badGround?: number;
  /** Fire support from aimed bombers and shelling ships, as a share of each side's damage (games saved before version 1.4 have none). */
  attackerFire?: number;
  defenderFire?: number;
}

/** One reason for how a battle ended, e.g. "attacking into mountains". */
export interface Cause {
  text: string;
  /** How much it mattered; causes are listed biggest first. */
  weight: number;
}

/** What is kept after a battle ends, for the player to read. */
export interface BattleReport {
  id: number;
  province: number;
  startDay: number;
  endDay: number;
  attackers: string[];
  defenders: string[];
  winner: 'attacker' | 'defender';
  attackerDivisions: number;
  defenderDivisions: number;
  attackerLosses: number;
  defenderLosses: number;
  surrendered: number;
  /** Why it ended this way, biggest cause first. */
  causes: Cause[];
}

/** Everything that changes during a game. */
export interface World {
  mode: Mode;
  /**
   * The countries people lead (1.12, players.ts): empty when the AI leads every country, one in
   * single-player, up to eight in a multiplayer Free-for-all. Saves from before 1.12 had one
   * `player` instead (upgrade.ts).
   */
  players: string[];
  seed: number;
  /** State of the seeded random-number generator (see rng.ts). */
  rng: number;
  /** Days since the start date. */
  day: number;
  /** The first day of the game, as an ISO date. */
  startDate: string;
  units: Unit[];
  nextUnitId: number;
  /** Who controls each province right now, by province id. */
  controller: string[];
  /** Whose land each province is, by province id. It starts as the 1936 owner and changes only by treaty or annexation. A province controlled by someone else is occupied. */
  owner: string[];
  /** Relations, pacts, world tension, causes for war and decisions waiting for the player (see diplomacy.ts). */
  diplomacy: Diplomacy;
  /** Pairs of countries at war, each written "A|B" with the names in alphabetical order. */
  wars: string[];
  /** Who declared each war, by the same "A|B" key. */
  declaredBy: Record<string, string>;
  /** Countries that have surrendered. */
  capitulated: string[];
  /**
   * Countries that sit out the war for now (version 1.7): the rest of the world in Story mode,
   * until later versions bring in Japan, America and China. They take no part: no economy, no
   * diplomacy, and nobody can declare war on them. Missing means everyone is awake.
   */
  asleep?: string[];
  /** A game saved before version 1.7, on the map of Europe, North Africa and the Near East only. Its new countries stay asleep for good. */
  europeOnly?: boolean;
  battles: Battle[];
  nextBattleId: number;
  /** The most recent battle reports, oldest first (the last 60 are kept). */
  reports: BattleReport[];
  /** Each country's economy, by country name. */
  economies: Record<string, Economy>;
  /** Factories standing in each province, by province id. Whoever controls the province uses them. */
  factories: { civ: number[]; mil: number[] };
  /** Navy and air (Stage G). */
  fleets: Fleet[];
  wings: Wing[];
  /** The next id for a fleet or a wing. */
  nextForceId: number;
  /** Share of the factories in a province put out of action by bombing, by province id, 0 to 0.5. Only bombed provinces are listed. */
  bombed: Record<number, number>;
  /** Sea zones where fleets fought yesterday. */
  clashes: string[];
  /** The most recent news from the sea and the air, oldest first (the last 60 are kept). */
  forceLog: ForceEvent[];
  nextForceEventId: number;
  /** Story mode's history cards, chapters and events; Free-for-all's clock (see story.ts). */
  story: StoryState;
  /** Who held each province, once a week, for the war replay (see replay.ts). Games saved before version 1.2 start recording when loaded. */
  replay?: Replay;
  /** Armies: groups of divisions with one order between them (armies.ts). Games saved before version 1.3 have none. */
  armies?: Army[];
  nextArmyId?: number;
  /** Joint attacks waiting to go (strike.ts). Games saved before version 1.4 have none. */
  strikes?: Strike[];
  nextStrikeId?: number;
}

/** How hard an army pushes: how good the odds must be before it attacks. */
export type Pace = 'careful' | 'steady' | 'allOut';

/**
 * What an army is doing (armies.ts):
 *   none      nothing by itself: you move its divisions by hand;
 *   hold      spread along the border with `foe`, more divisions where more enemies stand;
 *   push      attack toward `target`, on the provinces in the way, at a `pace`. At peace it deploys on the border instead;
 *   fallBack  go back to `to` and the provinces next to it, and dig in there;
 *   reserve   wait at `at`, and counter-attack any breakthrough within two provinces.
 */
export type ArmyOrder =
  | { kind: 'none' }
  /** Without `at`: the whole border with `foe`. With it: the ground around `at`, which a push has just taken. */
  | { kind: 'hold'; foe: string; at?: number }
  | { kind: 'push'; target: number; foe: string; pace: Pace }
  | { kind: 'fallBack'; to: number }
  | { kind: 'reserve'; at: number };

/** A group of divisions under one order. */
export interface Army {
  id: number;
  owner: string;
  name: string;
  /** 1 to 9: the number key that selects it. 0 when all nine are taken. */
  slot: number;
  /** Its divisions, by id. */
  units: number[];
  order: ArmyOrder;
  /** The day the order was given. That day the army takes back every division; afterwards it leaves alone those you march by hand. */
  orderDay: number;
  /** New divisions join it as they are raised. */
  reinforce: boolean;
  /** Its commander (commanders.ts), if any. */
  commander?: string;
}

/**
 * The front once a week: who held each province at the start, and what changed each week.
 * Only changes are kept, so a whole war fits in a few dozen kilobytes.
 */
export interface Replay {
  /** The day recording began, and who held each province that day. */
  startDay: number;
  base: string[];
  /** Weeks in which provinces changed hands: the day, and each [province, new holder]. */
  weeks: { day: number; changes: [number, string][] }[];
  /** Who held each province at the last record (the base with every change applied). */
  now: string[];
}

/** Which start a game uses: the full campaign from 1 January 1936, or the short scenario that opens on 1 September 1939. */
export type StartId = '1936' | '1939';

/** A passing condition that makes one country's divisions hit harder or less hard for a while, e.g. an army caught by surprise. */
export interface ArmyEffect {
  id: string;
  country: string;
  /** The last day it applies. */
  until: number;
  /** Multipliers for its divisions' attack and defence (0.75 = a quarter weaker). */
  attack: number;
  defence: number;
  /** One line for the player. */
  why: string;
}

/** A history card that has been shown, with what the game looked like on that day. */
export interface CardRecord {
  id: string;
  day: number;
  /** "In your game: ..." as it stood when the card came up. */
  inGame: string;
}

/** How a chapter ended for the player: one true or false per objective, in the chapter's order. */
export interface ChapterRecord {
  id: string;
  day: number;
  met: boolean[];
}

/** Everything Story mode remembers, plus the few things Free-for-all needs (losses, the clock). */
export interface StoryState {
  start: StartId;
  /** How closely AI governments keep to the real timetable. */
  history: 'close' | 'loose';
  /** Days by which each entry of the AI's historical agenda is shifted (all zero when history is 'close'). */
  drift: Record<string, number>;
  cards: CardRecord[];
  /** Story events that have been dealt with, and what the player chose (the option's number). */
  fired: string[];
  choices: Record<string, number>;
  /** The Spanish Civil War, fought off the map: who is ahead (above zero: the Nationalists) and how it stands. */
  spain: { state: 'peace' | 'war' | 'nationalist' | 'republic'; balance: number };
  effects: ArmyEffect[];
  /** Countries that signed an armistice and live on as a neutral rump state (France under the Vichy government). */
  armistice: string[];
  chapters: ChapterRecord[];
  /** Strength lost in battle so far by each country, in division-equivalents. */
  losses: Record<string, number>;
  /** The player's own wars: the first day at war, the last, and how many days in all. */
  playerWar: { first: number | null; last: number | null; days: number };
  /** The day a war between two great powers first broke out, or null. */
  greatWar: number | null;
  /** When and why the game reached its end. The player may keep playing afterwards. */
  ended: { day: number; why: string } | null;
  /** The day the clock runs out. */
  endDay: number;
  /** Free-for-all games started from the menu: AI countries attack weak neighbours and look for allies on their own (opportunist.ts). */
  opportunist: boolean;
  /** Set in a tutorial lesson (src/tutorial): no history cards, story events, random events or end of the game. */
  lesson?: string;
  /** Soviet divisions kept in the Far East, facing Japan, off this map (story.ts). Missing in older saves means none. */
  farEast?: number;
  /** American aid shipped across the oceans (1.9, america.ts): the last month's convoys, and the totals so far. */
  lendLease?: LendLeaseRecord;
  /** The Pacific war (1.10, pacific.ts): Japan's oil, the embargo, governments in exile. Missing in older saves: the Pacific war stays as it was in 1.9. */
  pacific?: import('./pacific').PacificState;
  /** Divisions of the Volkssturm raised so far (1.11, story.ts). Missing means none. */
  volkssturm?: number;
}

/** One month's convoys of American aid to one country, by one route, in factory-days of equipment (KIT_COST). */
export interface Shipment {
  to: string;
  route: string;
  sent: number;
  sunk: number;
  /** Cash and Carry: what the buyer paid, in millions. */
  paid?: number;
}
export interface LendLeaseRecord {
  day: number;
  shipments: Shipment[];
  /** Totals since the start, by country: sent and sunk, in factory-days. */
  total: Record<string, { sent: number; sunk: number }>;
}

export type PactKind = 'alliance' | 'guarantee' | 'nonAggression';

/** An agreement between two countries. A guarantee runs one way: `a` promises to defend `b`. */
export interface Pact {
  kind: PactKind;
  a: string;
  b: string;
  /** The day it was signed. */
  since: number;
}

/** What an ultimatum asks for. */
export type Demand =
  /** The whole country joins the one making the demand. */
  | { kind: 'annex' }
  /** Hand over these provinces. `arms` also hands over border forts and arms works that are too small to show on the map: a third of the army and up to two military factories. */
  | { kind: 'cede'; provinces: number[]; arms?: boolean }
  /** Accept occupation without a fight. */
  | { kind: 'submit' };

export type PeaceTerms = 'white' | 'asHeld';

/** An ultimatum that is waiting for answers. */
export interface Ultimatum {
  id: number;
  by: string;
  on: string;
  demand: Demand;
  /** The day it runs out. Whoever has not answered by then gets the default answer. */
  deadline: number;
  /** What each protector of the target has said: true = it will fight. */
  stances: Record<string, boolean | null>;
  /** The AI making the demand goes to war after a refusal only at these odds or better. */
  warOdds: number;
  /** The entry in the historical agenda this came from, if any. */
  aim?: string;
}

/** A choice waiting for the player. If the deadline passes, `fallback` is taken. */
export interface Decision {
  id: number;
  /** The country that has to decide: a player's (several players each get their own). */
  country: string;
  kind: 'ultimatum' | 'backing' | 'honour' | 'proposal' | 'peace' | 'call' | 'event';
  /** The country it comes from, or is about. */
  from: string;
  /** A second country involved, e.g. the one that was attacked. */
  about?: string;
  /** Which ultimatum, pact or terms this is about. */
  ultimatum?: number;
  pact?: PactKind;
  terms?: PeaceTerms;
  aim?: string;
  /** For kind 'honour': saying no costs nothing, because the promise would mean a second great war. */
  excused?: boolean;
  /** For kind 'event': which story event this is (story.ts). */
  event?: string;
  title: string;
  text: string;
  options: { label: string; effect: string }[];
  deadline: number;
  fallback: number;
}

/** One line of diplomatic news. */
export interface DipEvent {
  id: number;
  day: number;
  kind: 'war' | 'peace' | 'pact' | 'crisis' | 'government' | 'info';
  text: string;
  /** The countries it involves, the one acting first. */
  countries: string[];
  /** Only for this player's eyes: an answer to an offer the player made (1.12). Missing: news for everyone. */
  to?: string;
}

/** Everything about relations between countries (see diplomacy.ts). */
export interface Diplomacy {
  /** How two countries regard each other, -100 to 100, by "A|B" key (names in alphabetical order). */
  relations: Record<string, number>;
  pacts: Pact[];
  /** World tension, 0 to 100: how close Europe feels to a general war. */
  tension: number;
  /** How many times each country has broken the peace: ultimatums that were given in to, and wars it started. */
  aggression: Record<string, number>;
  /** Causes for war that run out: `by` may declare war on `on` until day `until`. */
  causes: { by: string; on: string; until: number; why: string }[];
  /** Cases for war being built. */
  justifying: { by: string; on: string; daysLeft: number }[];
  /** Truces after a peace, by "A|B" key: the day each one ends. */
  truces: Record<string, number>;
  /** Wars fought for a limited aim, by "A|B" key: the provinces the attacker wants. */
  aims: Record<string, { by: string; provinces: number[]; incident?: number }>;
  // incident: a border incident (diplomacy.ts startIncident, 1.8) that ends on this day.
  /** The day each war started, and wars that were joined to honour a pact, by "A|B" key. */
  warStart: Record<string, number>;
  honour: string[];
  /** Countries that are gone, and who conquered or annexed each. */
  conquered: Record<string, string>;
  /** For each country that is gone: who had promised to defend it. They do not make peace with its conqueror lightly. */
  owed: Record<string, string[]>;
  /** Diplomatic missions under way, each written "from>to". */
  missions: string[];
  /** The historical agenda (agenda.ts): 'done', 'dropped', or the day to look at it again. */
  agenda: Record<string, 'done' | 'dropped' | number>;
  /** Proposals that were turned down, by "from>to:what": the day they may be made again. */
  rebuffs: Record<string, number>;
  ultimatums: Ultimatum[];
  decisions: Decision[];
  nextId: number;
  /** The most recent diplomatic news, oldest first (the last 80 are kept). */
  log: DipEvent[];
}

/** What a player or an AI can tell its units to do. */
export type Order =
  /** March to a province. With `friendly`, only through your own and allied land (armies moving behind their front). With `through`, by way of that province first. */
  | { type: 'move'; unit: number; to: number; friendly?: boolean; through?: number }
  | { type: 'halt'; unit: number }
  // Navy and air (Stage G).
  /** Send a division by sea to a coastal province: a transport to friendly land, a landing on an enemy shore. */
  | { type: 'ship'; unit: number; to: number }
  /** Send a fleet to a sea zone, give it a mission, or both. */
  | { type: 'fleet'; fleet: number; zone?: string; mission?: FleetMission; target?: number | null }
  /** Move ships from one fleet to another in the same zone, or (with `to` null) into a new fleet. */
  | { type: 'transfer'; fleet: number; to: number | null; kind: ShipKind; count: number }
  /** Move a wing to a new base, give it a mission, aim it at one province (null: spread out again), or all three. */
  | { type: 'wing'; wing: number; base?: number; mission?: WingMission; target?: number | null }
  /** Paratroopers drop on a province behind the enemy's line (strike.ts). */
  | { type: 'drop'; unit: number; to: number }
  /** A joint attack on a province: these divisions go in by `how` once these fleets and wings are in place. */
  | { type: 'strike'; country: string; province: number; how: Strike['how']; units: number[]; wings: number[]; fleets: number[] }
  // Diplomacy (Stage F). `by` is the country giving the order.
  | { type: 'declareWar'; by: string; on: string }
  /** Sign a white peace at once. Used by treaties and tests; players and AI countries use offerPeace. */
  | { type: 'makePeace'; a: string; b: string }
  | { type: 'offerPeace'; by: string; to: string; terms: PeaceTerms }
  /** Propose an alliance or a non-aggression pact. `agreed` is set by the historical agenda when both governments have already settled it. */
  | { type: 'propose'; by: string; to: string; pact: 'alliance' | 'nonAggression'; agreed?: boolean }
  | { type: 'guarantee'; by: string; on: string }
  | { type: 'endPact'; by: string; other: string; pact: PactKind }
  /** Start building a case for war. */
  | { type: 'justify'; by: string; on: string }
  /** Demand what you claim. Without `demand`, the country's standing claim is used. */
  | { type: 'ultimatum'; by: string; on: string; demand?: Demand; warOdds?: number; aim?: string }
  | { type: 'mission'; by: string; to: string; on: boolean }
  /** Ask an ally to join your war against a country. */
  | { type: 'callAlly'; by: string; ally: string; against: string }
  /** Answer a decision that is waiting. */
  | { type: 'decide'; by: string; id: number; option: number }
  /** Decide the future of a country you have conquered. */
  | { type: 'settle'; by: string; target: string; how: 'annex' | 'friendly' }
  /** The AI's historical agenda: carry out an entry, or put it off. */
  | { type: 'aim'; id: string; go: boolean }
  // The economy (Stage D). `country` is the country giving the order.
  | { type: 'setTax'; country: string; rate: number }
  | { type: 'setBondShare'; country: string; share: number }
  | { type: 'setRationing'; country: string; on: boolean }
  | { type: 'setImports'; country: string; on: boolean }
  | { type: 'setConscription'; country: string; level: number }
  /** Set aside this share of the military factories' output for Lend-Lease (1.9, america.ts). */
  | { type: 'setLendLease'; country: string; share: number }
  /** Put this many military factories on the line for one kind of division. */
  | { type: 'setLine'; country: string; unit: LineKind; factories: number }
  /** Set aside this many civilian factories for construction. */
  | { type: 'setConstruction'; country: string; factories: number }
  | { type: 'build'; country: string; kind: FactoryKind; province: number }
  | { type: 'cancelBuild'; country: string; index: number }
  /** Form a new division from finished equipment and recruits. */
  | { type: 'raise'; country: string; unit: UnitType }
  /** Form a new air wing from finished aircraft. */
  | { type: 'raiseWing'; country: string; plane: PlaneKind }
  // Research and national plans (Stage E).
  /** Put a research team (0 or 1) on a technology, or stand it down with null. */
  | { type: 'setResearch'; country: string; slot: number; tech: string | null }
  | { type: 'startPlan'; country: string; plan: string }
  /** Give up the plan under way. The work done on it is lost. */
  | { type: 'cancelPlan'; country: string }
  // Armies (Stage K2). `country` is the country giving the order.
  /** Make these divisions an army. They leave any army they were in. */
  | { type: 'formArmy'; country: string; units: number[]; name?: string }
  | { type: 'armyOrder'; country: string; army: number; order: ArmyOrder }
  /** Move divisions into an army (out of any other), or take them out of it. */
  | { type: 'armyUnits'; country: string; army: number; add?: number[]; remove?: number[] }
  | { type: 'armySettings'; country: string; army: number; name?: string; reinforce?: boolean; commander?: string | null }
  | { type: 'disbandArmy'; country: string; army: number };
