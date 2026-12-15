/**
 * Operations overseas: the expeditions and landings an AI country makes on its real dates.
 *
 * The army commander (ai.ts) sends divisions by sea on its own when it has nothing better to do,
 * but the great landings of the war were planned months ahead, for a place and a season. This
 * is the timetable of those plans. Like the historical agenda (agenda.ts), each operation has a
 * real date and conditions: if the situation has changed (the enemy holds the sea, the coast is
 * strongly held, the war has taken another course), the operation waits, and after its last
 * day it is given up.
 *
 *   help     Divisions go by sea to an ally's ports while it fights, up to `follow` of them.
 *            When `ends` says so they are taken home again (Norway, June 1940).
 *   landing  Up to `size` rested divisions land on the first of `targets` that the enemy holds
 *            and whose coast the country's navy controls. Once ashore, the front there gets
 *            up to `follow` divisions by sea.
 *
 * In Story mode only, and only for a country the AI leads: a player plans their own landings.
 */
import { ATLANTIC } from './countries';
import { partsOf, PROVINCES } from './map';
import type { World } from './types';
import { ITALY_FALL, SHOCK } from './story';
import { atWar } from './war';
import { isHuman } from './players';

export interface Operation {
  id: string;
  /** The country that carries it out. */
  by: string;
  kind: 'help' | 'landing';
  /** The real date: nothing happens before it. */
  date: string;
  /** The last day it may begin. */
  until: string;
  /** Where it lands, in order of preference (a landing), or the country it helps. */
  targets: number[];
  /** The land the expedition fights in: a front that touches it may take up to `follow` divisions. */
  area: number[];
  /** Divisions in the first wave (a landing). */
  size: number;
  follow: number;
  /** Why it is waiting, or null when it can go ahead. */
  needs: (w: World) => string | null;
  /** For a help: the expedition is called home. */
  ends?: (w: World) => boolean;
  /** One line on what really happened, for the reports. */
  history: string;
  /**
   * One of the landings of the Pacific war (1.10): it may go in while other landings are under
   * way, so that Japan's southern attack and the American island road can land in several places
   * at once, and the fleet for it may come from home waters. A small one (`size` under 4) lands
   * on an island with the divisions it has.
   */
  wave?: boolean;
}

const P = (name: string): number => PROVINCES.find((q) => q.name === name)!.id;
const landOf = (...countries: string[]): number[] => PROVINCES.filter((p) => countries.includes(p.owner)).map((p) => p.id);
/** These provinces and every part cut from them for the finer map. */
const named = (...names: string[]): number[] => names.map(P).flatMap(partsOf);
/** Mainland France: not Corsica, North Africa or the Levant. */
const FRANCE = named('Île-de-France', 'Lorraine', 'Provence', 'Burgundy', 'Gascony', 'Guyenne', 'Roussillon', 'Languedoc', 'Poitou', 'Brittany', 'Normandy', 'Limousin', 'Orléanais');
/** Italy itself, without Libya: holding Libya is not a landing in Italy. */
const ITALY = named('Sicily', 'Sardinia', 'Calabria', 'Campania', 'Apulia', 'Lazio', 'Umbria', 'Emilia', 'Lombardy', 'Piedmont', 'Veneto');
/** Great Britain and Northern Ireland, where the American and Canadian armies gathered. */
const BRITAIN = named('Northern Ireland', 'Wales', 'Yorkshire', 'Southern England', 'Northern England', 'Scottish Lowlands', 'London', 'South West England', 'Scottish Highlands');
/** North Africa from Morocco to Egypt. */
const NORTH_AFRICA = named('Fez', 'Marrakech', 'Oran', 'Constantine', 'Tunisia', 'Tripolitania', 'Cyrenaica', 'Western Desert', 'Sollum', 'Cairo');
/** Egypt and Libya: the Western Desert. */
const DESERT = named('Western Desert', 'Sollum', 'Cairo', 'Sinai', 'Tripolitania', 'Cyrenaica');
const LOW_COUNTRIES = (): number[] => landOf('Belgium', 'Netherlands', 'Luxembourg');
const axisWar = (w: World, c: string): string | null => (!atWar(w, c, 'Germany') && !atWar(w, c, 'Italy') ? 'it is not at war with the Axis' : null);
const first = (...checks: (string | null | false)[]): string | null => (checks.find((c) => !!c) as string | undefined) ?? null;
const gone = (w: World, name: string): boolean => w.capitulated.includes(name) || w.story.armistice.includes(name);
/** Days since Germany attacked through the Low Countries (when the shock of May 1940 began, story.ts), or -1. */
const westDays = (w: World): number => {
  const shock = w.story.effects.find((x) => x.id === 'shock' && x.country === 'France');
  return shock ? w.day - (shock.until - SHOCK.days) : -1;
};

export const OPERATIONS: Operation[] = [
  {
    id: 'op-norway', by: 'United Kingdom', kind: 'help', date: '1940-04-12', until: '1940-06-30',
    targets: [P('Nordland'), P('Hedmark')], area: landOf('Norway'), size: 0, follow: 4,
    needs: (w) => first(!atWar(w, 'United Kingdom', 'Germany') && 'it is not at war with Germany', !atWar(w, 'Germany', 'Norway') && 'Germany has not attacked Norway', gone(w, 'Norway') && 'Norway has fallen'),
    // Called home when the battle for France goes wrong.
    ends: (w) => westDays(w) >= 25 || gone(w, 'France'),
    history: 'British and French troops sailed for Norway within days of the German attack and landed at Narvik, Namsos and Åndalsnes from 14 April 1940. They were taken off in early June, when France was collapsing, and Norway surrendered on 10 June.',
  },
  {
    id: 'op-greece', by: 'United Kingdom', kind: 'help', date: '1941-03-07', until: '1941-12-31',
    targets: [P('Attica'), P('Salonika')], area: landOf('Greece'), size: 0, follow: 5,
    needs: (w) => first(!atWar(w, 'United Kingdom', 'Italy') && !atWar(w, 'United Kingdom', 'Germany') && 'it is not at war with the Axis', !w.wars.some((k) => k.split('|').includes('Greece')) && 'Greece is not at war', gone(w, 'Greece') && 'Greece has fallen'),
    history: 'From March 1941 about 60,000 British, Australian and New Zealand troops went to Greece. When Germany attacked in April they were driven back and taken off by sea at the end of the month.',
  },
  {
    id: 'op-husky', by: 'United Kingdom', kind: 'landing', date: '1943-07-10', until: '1945-05-08',
    targets: [P('Sicily'), P('Calabria'), P('Sardinia')], area: ITALY, size: 8, follow: 14,
    needs: (w) => first(!atWar(w, 'United Kingdom', 'Italy') && 'it is not at war with Italy'),
    history: 'On 10 July 1943 British, Canadian and American troops landed in Sicily. The island was taken in five weeks, and within a fortnight of the landing Mussolini had fallen.',
  },
  {
    id: 'op-avalanche', by: 'United Kingdom', kind: 'landing', date: '1943-09-03', until: '1945-05-08',
    targets: [P('Calabria'), P('Campania'), P('Apulia')], area: ITALY, size: 8, follow: 16,
    needs: (w) => first(!atWar(w, 'United Kingdom', 'Germany') && !atWar(w, 'United Kingdom', 'Italy') && 'it is not at war in Italy', ![P('Sicily'), P('Calabria')].some((p) => friendlyTo(w, 'United Kingdom', p)) && 'Sicily has not been taken'),
    history: 'British troops crossed to Calabria on 3 September 1943 and landed at Salerno on the 9th. The campaign up the length of Italy lasted until May 1945.',
  },
  {
    id: 'op-overlord', by: 'United Kingdom', kind: 'landing', date: '1944-06-06', until: '1945-05-08',
    targets: [P('Normandy'), P('Brittany'), P('Holland')], area: [...FRANCE, ...LOW_COUNTRIES()], size: 8, follow: 35,
    needs: (w) => first(!atWar(w, 'United Kingdom', 'Germany') && 'it is not at war with Germany'),
    history: 'On 6 June 1944 the Allies landed in Normandy. Paris was freed on 25 August and the German army in France was destroyed in the Falaise pocket.',
  },
  {
    id: 'op-dragoon', by: 'United States', kind: 'landing', date: '1944-08-15', until: '1945-05-08',
    targets: [P('Provence'), P('Languedoc')], area: FRANCE, size: 6, follow: 12,
    needs: (w) => first(!atWar(w, 'United States', 'Germany') && 'it is not at war with Germany'),
    history: 'On 15 August 1944 American and French troops landed in Provence and advanced up the Rhône valley.',
  },
  // ----- America and the Dominions (1.9) -----
  {
    id: 'op-bolero', by: 'United States', kind: 'help', date: '1942-01-26', until: '1945-05-08',
    targets: [P('Northern Ireland'), P('South West England'), P('Southern England'), P('Wales')], area: BRITAIN, size: 0, follow: 12,
    needs: (w) => first(!atWar(w, 'United States', 'Germany') && 'it is not at war with Germany', gone(w, 'United Kingdom') && 'Britain has fallen'),
    history: 'The first American troops reached Northern Ireland on 26 January 1942. By June 1944 more than a million and a half Americans were in Britain, waiting for the invasion of France (Operation Bolero).',
  },
  {
    id: 'op-torch', by: 'United States', kind: 'landing', date: '1942-11-08', until: '1945-05-08',
    targets: [P('Oran'), P('Rabat'), P('Constantine')], area: NORTH_AFRICA, size: 6, follow: 10,
    needs: (w) => axisWar(w, 'United States'),
    history: 'On 8 November 1942 American and British troops landed in Morocco and Algeria, held by Vichy France. The French changed sides after three days; Germany rushed troops into Tunisia, where the Axis armies in Africa surrendered in May 1943.',
  },
  {
    id: 'op-husky-us', by: 'United States', kind: 'landing', date: '1943-07-10', until: '1945-05-08',
    targets: [P('Sicily'), P('Calabria'), P('Sardinia')], area: ITALY, size: 4, follow: 8,
    needs: (w) => first(!atWar(w, 'United States', 'Italy') && !atWar(w, 'United States', 'Germany') && 'it is not at war in Italy'),
    history: 'Patton\'s Seventh Army landed in the south-west of Sicily beside Montgomery\'s Eighth, and raced through Palermo to Messina.',
  },
  {
    id: 'op-avalanche-us', by: 'United States', kind: 'landing', date: '1943-09-09', until: '1945-05-08',
    targets: [P('Campania'), P('Calabria'), P('Lazio')], area: ITALY, size: 4, follow: 10,
    needs: (w) => first(!atWar(w, 'United States', 'Germany') && !atWar(w, 'United States', 'Italy') && 'it is not at war in Italy', ![P('Sicily'), P('Calabria')].some((p) => friendlyTo(w, 'United States', p)) && 'Sicily has not been taken'),
    history: 'The American Fifth Army landed at Salerno on 9 September 1943 and nearly lost the beachhead before it reached Naples on 1 October.',
  },
  {
    id: 'op-overlord-us', by: 'United States', kind: 'landing', date: '1944-06-06', until: '1945-05-08',
    targets: [P('Normandy'), P('Brittany'), P('Holland')], area: [...FRANCE, ...LOW_COUNTRIES()], size: 6, follow: 25,
    needs: (w) => first(!atWar(w, 'United States', 'Germany') && 'it is not at war with Germany'),
    history: 'Two of the five beaches in Normandy, Utah and Omaha, were American. By the end of the war in Europe the United States had sixty divisions on the Western Front.',
  },
  {
    id: 'op-canada', by: 'Canada', kind: 'help', date: '1939-12-17', until: '1945-05-08',
    targets: [P('Southern England'), P('South West England'), P('Wales')], area: BRITAIN, size: 0, follow: 4,
    needs: (w) => first(!atWar(w, 'Canada', 'Germany') && 'it is not at war with Germany', gone(w, 'United Kingdom') && 'Britain has fallen'),
    history: 'The 1st Canadian Division landed in Britain in December 1939. The Canadian Army in Britain grew to five divisions, guarding the south coast for years before it fought in Sicily, Italy and Normandy.',
  },
  {
    id: 'op-overlord-ca', by: 'Canada', kind: 'landing', date: '1944-06-06', until: '1945-05-08',
    targets: [P('Normandy'), P('Holland'), P('Brittany')], area: [...FRANCE, ...LOW_COUNTRIES()], size: 4, follow: 5,
    needs: (w) => first(!atWar(w, 'Canada', 'Germany') && 'it is not at war with Germany'),
    history: 'The 3rd Canadian Division landed on Juno beach on D-Day. The First Canadian Army then cleared the Channel coast and the Scheldt, and freed much of the Netherlands.',
  },
  {
    id: 'op-anzac', by: 'Australia', kind: 'help', date: '1940-02-12', until: '1943-01-31',
    targets: [P('Cairo'), P('Western Desert'), P('Sinai')], area: DESERT, size: 0, follow: 3,
    needs: (w) => first(axisWar(w, 'Australia')),
    ends: (w) => w.day >= dayOf(w.startDate, '1943-02-01'),
    history: 'Three Australian divisions fought in North Africa, Greece, Crete and Syria: the 9th held Tobruk through a siege of eight months in 1941 and fought at El Alamein. With Japan at the door they went home, the last in February 1943.',
  },
  {
    id: 'op-kiwi', by: 'New Zealand', kind: 'help', date: '1940-02-12', until: '1945-05-08',
    targets: [P('Cairo'), P('Western Desert'), P('Sinai')], area: DESERT, size: 0, follow: 1,
    needs: (w) => first(axisWar(w, 'New Zealand')),
    history: 'The 2nd New Zealand Division fought in Greece, Crete, the Western Desert, Tunisia and Italy, one of the most famous divisions of the war.',
  },
  {
    id: 'op-springbok', by: 'South Africa', kind: 'help', date: '1940-12-01', until: '1943-05-31',
    targets: [P('Cairo'), P('Western Desert'), P('Sinai')], area: DESERT, size: 0, follow: 2,
    needs: (w) => first(axisWar(w, 'South Africa')),
    ends: (w) => w.day >= dayOf(w.startDate, '1943-06-01'),
    history: 'South African divisions fought in East Africa and the Western Desert: the 2nd was captured at Tobruk in June 1942, the 1st fought at El Alamein. Only volunteers served abroad.',
  },
  ...pacificOperations(),
  // ----- East Asia (1.8) -----
  {
    id: 'op-shanghai', by: 'Japan', kind: 'landing', date: '1937-08-13', until: '1939-12-31',
    targets: [P('Shanghai'), P('Northern Chekiang'), P('Northern Kiangsu')], area: named('Shanghai', 'Kiangsu', 'Northern Chekiang', 'Chekiang', 'Northern Kiangsu', 'Southern Anhwei', 'Anhwei', 'Hupeh', 'Northern Kiangsi'), size: 5, follow: 14,
    needs: (w) => first(!atWar(w, 'Japan', 'China') && 'it is not at war with China'),
    history: 'Chiang Kai-shek opened a second front at Shanghai on 13 August 1937 with his best German-trained divisions, to draw Japan away from the north and show the world that China would fight. Japan landed army after army; Shanghai fell in November after three months, and Nanking on 13 December.',
  },
  {
    id: 'op-canton', by: 'Japan', kind: 'landing', date: '1938-10-12', until: '1941-12-31',
    targets: [P('Eastern Kwangtung'), P('Kwangtung')], area: named('Kwangtung', 'Eastern Kwangtung', 'Eastern Kwangsi', 'Kwangsi', 'Southern Hunan'), size: 4, follow: 8,
    needs: (w) => first(!atWar(w, 'Japan', 'China') && 'it is not at war with China'),
    history: 'On 12 October 1938 Japanese troops landed at Bias Bay and took Canton nine days later, closing China\'s last big port. Wuhan fell the same week, and the government moved to Chungking.',
  },
];

/**
 * The Pacific war (1.10). Japan's southern attack of December 1941 to May 1942, and the road back:
 * the American island hopping across the Central Pacific and up from the Solomons, and the
 * Australians in New Guinea and Borneo. Each waits for a war with the island's holder and for its
 * navy to hold the sea off the beach, so a stronger or weaker navy changes the dates.
 */
function pacificOperations(): Operation[] {
  const atWarWith = (w: World, by: string, targets: number[]): string | null =>
    targets.some((p) => atWar(w, by, w.controller[p])) ? null : `${by} is not at war with whoever holds ${PROVINCES[targets[0]].name}`;
  const op = (id: string, by: string, date: string, until: string, places: string[], size: number, follow: number, history: string, area?: string[]): Operation => {
    const targets = places.map(P);
    return { id, by, kind: 'landing', date, until, targets, area: named(...(area ?? places)), size, follow, wave: true, needs: (w) => atWarWith(w, by, targets), history };
  };
  const JP = 'Japan';
  const US = 'United States';
  return [
    op('op-malaya', JP, '1941-12-08', '1942-06-30', ['Malaya'], 4, 6, 'Japanese troops landed at Kota Bharu in Malaya and in southern Siam on 8 December 1941, an hour before the attack on Pearl Harbor. They raced down the peninsula, and Singapore surrendered on 15 February 1942 with 80,000 British, Indian and Australian troops.', ['Malaya', 'Southern Siam']),
    op('op-luzon-jp', JP, '1941-12-10', '1942-06-30', ['Luzon'], 4, 5, 'Japan bombed the American airfields in the Philippines on 8 December and landed on Luzon from the 10th. The Americans and Filipinos held out on Bataan until April 1942 and on Corregidor until May.'),
    op('op-guam', JP, '1941-12-10', '1942-06-30', ['Guam'], 1, 1, 'Guam, an American island in the middle of the Japanese Marianas, fell on 10 December 1941.'),
    op('op-wake', JP, '1941-12-11', '1942-06-30', ['Wake Island'], 1, 1, 'The marines on Wake Island beat off the first Japanese landing on 11 December 1941, but the island fell on the 23rd.'),
    op('op-gilberts-jp', JP, '1941-12-10', '1942-06-30', ['Gilbert Islands'], 1, 1, 'Japan occupied Makin and Tarawa in the British Gilbert Islands in December 1941.'),
    op('op-borneo-jp', JP, '1941-12-16', '1942-06-30', ['British Borneo', 'Eastern Borneo', 'Western Borneo'], 2, 3, 'Japan landed in British Borneo on 16 December 1941 for its oil fields, then took Dutch Borneo, Tarakan and Balikpapan, in January 1942.'),
    op('op-celebes', JP, '1942-01-11', '1942-06-30', ['Celebes', 'Moluccas'], 1, 2, 'Japanese marines and paratroopers took the Celebes and Ambon in January 1942.'),
    op('op-rabaul', JP, '1942-01-23', '1942-08-31', ['New Britain'], 2, 2, 'Japan took Rabaul, on New Britain, from its small Australian garrison on 23 January 1942 and made it the great base of the South Pacific.'),
    op('op-sumatra', JP, '1942-02-14', '1942-08-31', ['Southern Sumatra', 'Northern Sumatra'], 2, 3, 'Japanese paratroopers dropped on the oil refineries at Palembang on 14 February 1942, a day before Singapore fell.'),
    op('op-java', JP, '1942-02-28', '1942-08-31', ['Western Java', 'Eastern Java'], 4, 4, 'After the Allied fleet was beaten in the Battle of the Java Sea on 27 February 1942, Japan landed on Java. The Dutch East Indies surrendered on 8 March.'),
    op('op-timor', JP, '1942-02-19', '1942-08-31', ['Lesser Sunda Islands'], 1, 1, 'Japan landed on Timor on 19 February 1942, the day its carriers bombed Darwin.'),
    op('op-new-guinea-jp', JP, '1942-03-08', '1942-12-31', ['New Guinea', 'Dutch New Guinea'], 2, 3, 'Japan landed at Lae and Salamaua on New Guinea in March 1942.'),
    op('op-solomons-jp', JP, '1942-05-03', '1942-12-31', ['Solomon Islands'], 1, 2, 'Japan took Tulagi in the Solomon Islands on 3 May 1942 and began an airfield on Guadalcanal.'),
    op('op-port-moresby', JP, '1942-05-07', '1942-12-31', ['Papua'], 2, 3, 'The landing at Port Moresby was turned back after the Battle of the Coral Sea in May 1942, the first battle fought between carriers. Japan then marched over the Kokoda Track from the north coast, and was stopped within sight of the town.'),
    op('op-midway', JP, '1942-06-04', '1942-08-31', ['Midway'], 2, 2, 'Japan meant to take Midway and draw out the American carriers. On 4 June 1942 American dive bombers sank all four of its carriers there, and Japan never attacked in the Pacific again.'),
    // The road back.
    op('op-guadalcanal', US, '1942-08-07', '1945-09-02', ['Solomon Islands'], 2, 3, 'On 7 August 1942 American marines landed on Guadalcanal and took the unfinished airfield. Six months of fighting on land, at sea and in the air followed before Japan gave the island up in February 1943.'),
    op('op-new-britain', US, '1943-12-15', '1945-09-02', ['New Britain'], 2, 2, 'American troops landed on New Britain in December 1943. Rabaul itself, with 100,000 Japanese troops, was bypassed and left to wither.'),
    op('op-gilberts', US, '1943-11-20', '1945-09-02', ['Gilbert Islands'], 2, 2, 'Tarawa, 20 November 1943: about a thousand marines died in three days taking an island two miles long. The lessons learned there were used in every landing after it.'),
    op('op-marshalls', US, '1944-01-31', '1945-09-02', ['Marshall Islands'], 2, 2, 'Kwajalein and Eniwetok in the Marshall Islands fell in February 1944, much more cheaply than Tarawa.'),
    op('op-saipan', US, '1944-06-15', '1945-09-02', ['Mariana Islands', 'Guam'], 4, 4, 'Saipan, Tinian and Guam were taken in June to August 1944, and the Japanese carrier air force was destroyed in the Battle of the Philippine Sea. From the Marianas the B-29 bombers could reach Tokyo.'),
    op('op-peleliu', US, '1944-09-15', '1945-09-02', ['Palau', 'Caroline Islands'], 2, 2, 'The marines landed on Peleliu in the Palau Islands on 15 September 1944, expecting a few days of fighting; it took two months.'),
    op('op-leyte', US, '1944-10-20', '1945-09-02', ['Visayas', 'Mindanao'], 4, 5, 'General MacArthur returned to the Philippines at Leyte on 20 October 1944. The Battle of Leyte Gulf that followed, the largest naval battle in history, finished the Japanese navy as a fighting force.'),
    op('op-luzon', US, '1945-01-09', '1945-09-02', ['Luzon'], 6, 6, 'The Americans landed in Lingayen Gulf on Luzon on 9 January 1945. Manila was taken after a month of fighting that destroyed the city, and Japanese troops fought on in the mountains until the war ended.'),
    op('op-iwo-jima', US, '1945-02-19', '1945-09-02', ['Bonin Islands'], 3, 2, 'Iwo Jima, 19 February to 26 March 1945: three marine divisions took the island to give the B-29s a place to land on the way back from Japan. Nearly all of its 21,000 defenders died.'),
    op('op-okinawa', US, '1945-04-01', '1945-09-02', ['Okinawa'], 6, 4, 'Okinawa, April to June 1945, the bloodiest battle of the Pacific war: about 12,000 Americans, 100,000 Japanese soldiers and perhaps 100,000 of the island\'s people died. Kamikaze aircraft sank or damaged hundreds of ships.'),
    // Australia: help on Papua, then the landings of 1943 to 1945.
    { id: 'op-papua', by: 'Australia', kind: 'help', date: '1942-07-01', until: '1945-09-02', targets: [P('Papua')], area: named('Papua', 'New Guinea'), size: 0, follow: 3, wave: true,
      needs: (w) => first(!atWar(w, 'Australia', JP) && 'it is not at war with Japan', w.controller[P('Papua')] !== 'Australia' && 'Papua has fallen'),
      history: 'Australian militia and then the veterans of the Middle East stopped the Japanese on the Kokoda Track in September 1942 and threw them back to the north coast of Papua, at Buna and Gona, by January 1943.' },
    op('op-lae', 'Australia', '1943-09-04', '1945-09-02', ['New Guinea'], 3, 3, 'The Australian 9th Division landed near Lae on 4 September 1943, while American paratroopers dropped inland; Lae fell within two weeks.', ['New Guinea', 'Dutch New Guinea']),
    op('op-borneo-au', 'Australia', '1945-05-01', '1945-09-02', ['Eastern Borneo', 'British Borneo'], 3, 2, 'The Australian I Corps landed at Tarakan, Brunei and Balikpapan in Borneo from May to July 1945, the last great landings of the war.'),
    // Britain: Rangoon from the sea (Operation Dracula), as the Fourteenth Army came down from the north.
    op('op-dracula', 'United Kingdom', '1945-05-01', '1945-09-02', ['Lower Burma'], 3, 3, 'Fourteenth Army beat the Japanese in Burma at Imphal and Kohima in 1944 and at Meiktila in March 1945. On 2 May 1945 a landing from the sea found Rangoon already abandoned.'),
  ];
}

/** Friendly ground for this country: its own, or an ally's. */
function friendlyTo(w: World, country: string, p: number): boolean {
  const holder = w.controller[p];
  return holder === country || w.diplomacy.pacts.some((x) => x.kind === 'alliance' && ((x.a === country && x.b === holder) || (x.b === country && x.a === holder)));
}

const dayOf = (startDate: string, date: string): number => Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86400000);

/** The operations this country is carrying out today: their date has come, their last day has not passed, and nothing stands in the way. */
export function activeOperations(w: World, country: string): Operation[] {
  if (w.mode !== 'story' || isHuman(w, country) || w.story.lesson) return [];
  return OPERATIONS.filter((o) => o.by === country && w.day >= dayOf(w.startDate, o.date) && w.day <= dayOf(w.startDate, o.until) && !o.needs(w) && !o.ends?.(w));
}

/** Operations whose troops are ashore and still fighting: the landing has been made and the front there is alive. */
export function landedOperations(w: World, country: string): Operation[] {
  if (w.mode !== 'story' || isHuman(w, country)) return [];
  // A Pacific landing (`wave`) counts as made once one of its own beaches is held: its area may include an ally's land (southern Siam for Malaya).
  return OPERATIONS.filter((o) => o.by === country && o.kind === 'landing' && w.day >= dayOf(w.startDate, o.date) && (o.wave ? o.targets : o.area).some((p) => friendlyTo(w, country, p) && PROVINCES[p].owner !== country));
}

/** Expeditions that have been called home. */
export function endedOperations(w: World, country: string): Operation[] {
  if (w.mode !== 'story' || isHuman(w, country)) return [];
  return OPERATIONS.filter((o) => o.by === country && o.ends && w.day >= dayOf(w.startDate, o.date) && o.ends(w));
}

/**
 * Coasts kept for a landing whose date has not come yet: the commander makes no landing of his
 * own there before it. Without this the British AI landed in France in 1942 and 1943 whenever a
 * stretch of coast looked thinly held, two years before the real one.
 */
export function laterLandings(w: World, country: string): Set<number> {
  const out = new Set<number>();
  if (w.mode !== 'story' || isHuman(w, country) || w.story.lesson) return out;
  for (const o of OPERATIONS) if (o.by === country && o.kind === 'landing' && w.day < dayOf(w.startDate, o.date)) for (const p of [...o.targets, ...o.area]) out.add(p);
  // Nor on Germany's own coast, or in Denmark next door, before Normandy: the real Allies never tried
  // it, and a lucky landing that walked into an empty Berlin in 1941 (or from Jutland in 1943) ended the war in weeks.
  const overlord = OPERATIONS.find((o) => o.id.startsWith('op-overlord') && o.by === country);
  if (overlord && w.day < dayOf(w.startDate, overlord.date)) for (const p of PROVINCES) if (p.owner === 'Germany' || p.owner === 'Denmark') out.add(p.id);
  return out;
}

/**
 * America and the Dominions (1.9) send divisions overseas only for their operations: no landings
 * of the commander's own. Story mode, AI only.
 */
export function onlyOperations(w: Pick<World, 'mode' | 'players' | 'story'>, country: string): boolean {
  return w.mode === 'story' && !isHuman(w, country) && !w.story.lesson && ATLANTIC.includes(country);
}

/**
 * How far Japan's armies go into China, by date (1.8). In 1937 and 1938 Japan took the north China
 * plain, the lower Yangtze, Wuhan and Canton, the cities, railways and ports, and then stopped: its
 * generals knew they could not hold the empty west, and China fought on from Chungking. Ichi-Go, in
 * 1944, was the one great push after that, to open a railway to Indochina. The mountains of Shansi
 * and the far north-west are left out: Japan held a few towns and railways there, never the land.
 *
 * An army commander (ai.ts) of Japan or Manchukuo attacks China and the Communists only in the provinces
 * whose date has come. In Story mode only, and not for a player, who goes where they like.
 */
export const JAPAN_REACH: [string, string[]][] = [
  ['1937-07-07', ['Peiping', 'Hopeh', 'Northern Hopeh', 'Chahar', 'Shantung', 'Shanghai', 'Kiangsu', 'Northern Chekiang', 'Northern Kiangsu', 'Southern Anhwei']],
  ['1938-01-01', ['Western Shantung', 'Anhwei', 'Eastern Honan']],
  ['1938-06-01', ['Hupeh', 'Northern Kiangsi', 'Northern Shansi']],
  ['1938-10-12', ['Kwangtung', 'Eastern Kwangtung']],
  ['1939-02-10', ['Hainan']],
  ['1944-04-17', ['Honan', 'Hunan', 'Southern Hunan', 'Eastern Kwangsi', 'Kwangsi']],
];
const REACH_SIDE = ['Japan', 'Manchukuo', 'Siam'];
/**
 * And in the south (1.10): against Britain, America, the Dutch and the Dominions, Japan's armies
 * went for Malaya, Burma, the Philippines and the East Indies, and in March 1944 into India at
 * Imphal and Kohima. They never invaded India in earnest, nor Australia.
 */
export const SOUTH_REACH: [string, string[]][] = [
  ['1941-12-01', ['Hong Kong', 'Malaya', 'Lower Burma', 'British Borneo', 'Western Borneo', 'Eastern Borneo', 'Northern Sumatra', 'Southern Sumatra', 'Western Java', 'Eastern Java', 'Lesser Sunda Islands', 'Celebes', 'Moluccas', 'Luzon', 'Visayas', 'Mindanao', 'Guam', 'Wake Island', 'Gilbert Islands', 'New Britain', 'New Guinea', 'Dutch New Guinea', 'Solomon Islands', 'Papua']],
  ['1942-03-08', ['Upper Burma']],
  ['1944-03-08', ['Assam']],
];
const SOUTH_SIDE = ['Japan', 'Siam'];
const SOUTH_FOE = ['United Kingdom', 'United States', 'Netherlands', 'Australia', 'New Zealand'];
const SOUTH_IDS: [string, number[]][] = SOUTH_REACH.map(([date, names]) => [date, named(...names)]);
const REACH_FOES = ['China', 'Chinese Communists'];
const REACH_IDS: [string, number[]][] = JAPAN_REACH.map(([date, names]) => [date, named(...names)]);

/** The provinces this country's armies may attack in a war on `foe` today, or null when nothing limits them. */
export function reachOf(w: World, country: string, foe: string): Set<number> | null {
  if (w.mode !== 'story' || isHuman(w, country) || w.story.lesson || !REACH_SIDE.includes(country)) return null;
  if (SOUTH_SIDE.includes(country) && SOUTH_FOE.includes(foe) && w.story.pacific) {
    const out = new Set<number>();
    for (const [date, ids] of SOUTH_IDS) if (w.day >= dayOf(w.startDate, date)) for (const p of ids) out.add(p);
    return out;
  }
  if (!REACH_FOES.includes(foe)) return null;
  const out = new Set<number>();
  for (const [date, ids] of REACH_IDS) if (w.day >= dayOf(w.startDate, date)) for (const p of ids) out.add(p);
  return out;
}

/**
 * The Atlantic Wall (1.11). From Hitler's Directive 40 of March 1942 Germany fortified the coast
 * from Holland to the Spanish border and kept an army in the West to meet a landing: about 30
 * divisions in 1942 and nearly 60 by June 1944, about a fifth of the army. An AI Germany at war with
 * Britain or America keeps `share` of its divisions in these coastal provinces of France and the
 * Low Countries while it holds them, and more from Directive 51 (ai.ts wallShare). Before 1.11 it kept almost none in the West, and the
 * landings in Normandy met an empty France and reached the Rhine in weeks.
 */
export const WEST_WALL = {
  by: 'Germany', from: '1942-03-23', share: 0.06,
  /** Directive 51, 3 November 1943: the danger in the West now outweighed the East, and the West was to be reinforced. */
  reinforced: { from: '1943-11-03', share: 0.15 },
  coast: ['Holland', 'South Holland', 'Flanders', 'Flanders and Artois', 'Upper Normandy', 'Normandy', 'Upper Brittany', 'Brittany', 'Gascony', 'Languedoc', 'Provence'],
};
const WALL_IDS = WEST_WALL.coast.map(P);
/** The share of its army an AI country keeps on the Atlantic Wall today. */
export const wallShare = (w: World): number => (w.day >= dayOf(w.startDate, WEST_WALL.reinforced.from) ? WEST_WALL.reinforced.share : WEST_WALL.share);
/** The coastal provinces an AI country guards against a landing today (WEST_WALL), or none. */
export function westWall(w: World, country: string): number[] {
  if (w.mode !== 'story' || country !== WEST_WALL.by || isHuman(w, country) || w.story.lesson || w.day < dayOf(w.startDate, WEST_WALL.from)) return [];
  if (!['United Kingdom', 'United States'].some((x) => atWar(w, country, x))) return [];
  return WALL_IDS.filter((p) => w.controller[p] === country);
}

/**
 * Italy (1.11). From Mussolini's fall Germany kept an army in Italy (story.ts alaric): about 16
 * divisions, then 20 to 25 under Kesselring, who held the Allies south of Rome until June 1944 and
 * on the Gothic Line until April 1945. An AI Germany keeps ITALY_FALL.alaric divisions on the
 * Italian mainland while it or its Italian ally holds some of it and it is at war with Britain or
 * America. (Before 1.11 nobody held Italy after the armistice: the Italian army and then the
 * Allies walked up it into Austria and Bavaria within months.)
 */
const ITALY_MAINLAND = named('Calabria', 'Campania', 'Apulia', 'Lazio', 'Umbria', 'Emilia', 'Lombardy', 'Piedmont', 'Veneto');
export function italyGuard(w: World, country: string): number[] {
  if (w.mode !== 'story' || country !== 'Germany' || isHuman(w, country) || w.story.lesson || !w.story.fired.includes('italy-fall')) return [];
  if (!['United Kingdom', 'United States'].some((x) => atWar(w, country, x))) return [];
  return ITALY_MAINLAND.filter((p) => w.controller[p] === country || (w.controller[p] === 'Italy' && !atWar(w, country, 'Italy')));
}

/** A stretch of land an AI country keeps a garrison on, away from its fronts: its provinces and how many divisions. */
/**
 * The defence of Berlin (1.11). Once enemies stood on German soil, Berlin was made a fortress
 * and the approaches to it, from the Seelow Heights to the city, were held by about a dozen
 * divisions and the Volkssturm in April 1945. An AI fascist Germany at war with Britain or America
 * keeps `divisions` in its capital from the day an enemy holds any of its own land of 1936. Before
 * 1.11 Berlin was often empty, and in one run in sixteen a Soviet thrust took it in January 1944
 * with 300 German divisions in the field.
 */
export const BERLIN_GUARD = { by: 'Germany', divisions: 10 };
export function capitalGuard(w: World, country: string): number[] {
  if (w.mode !== 'story' || country !== BERLIN_GUARD.by || isHuman(w, country) || w.story.lesson) return [];
  if (w.economies[country]?.government !== 'fascist' || !['United Kingdom', 'United States'].some((x) => atWar(w, country, x))) return [];
  const capital = PROVINCES.find((p) => p.capital && p.owner === country);
  if (!capital || w.controller[capital.id] !== country) return [];
  const invaded = PROVINCES.some((p) => p.owner === country && w.controller[p.id] !== country && atWar(w, country, w.controller[p.id]));
  return invaded ? [capital.id] : [];
}

export interface GuardPost {
  provinces: number[];
  want: number;
}
/** Every guard post of an AI country today, for an army of `size` divisions (ai.ts). */
export function guardPosts(w: World, country: string, size: number): GuardPost[] {
  const out: GuardPost[] = [];
  const wall = westWall(w, country);
  if (wall.length) out.push({ provinces: wall, want: Math.floor(wallShare(w) * size) });
  const italy = italyGuard(w, country);
  if (italy.length) out.push({ provinces: italy, want: Math.min(ITALY_FALL.alaric, Math.floor(0.08 * size)) });
  const berlin = capitalGuard(w, country);
  if (berlin.length) out.push({ provinces: berlin, want: Math.min(BERLIN_GUARD.divisions, Math.floor(0.1 * size)) });
  return out;
}

/**
 * Borders an AI country keeps watch on without a war (1.8): Japan's Kwantung Army stood guard in
 * Manchuria against the Red Army throughout the war in China, with about a dozen divisions in the
 * late 1930s and many more in 1941. The army commander (ai.ts) deploys up to `divisions` there, as
 * for a war it is planning, but plans no attack.
 */
export const WATCH: { by: string; foe: string; divisions: number }[] = [
  { by: 'Japan', foe: 'Soviet Union', divisions: 15 },
  { by: 'Japan', foe: 'Mongolia', divisions: 3 },
];

/** The borders this country watches today, with the most divisions it puts on each. */
export function watchOf(w: World, country: string): Map<string, number> {
  const out = new Map<string, number>();
  if (w.mode !== 'story' || isHuman(w, country) || w.story.lesson) return out;
  for (const x of WATCH) if (x.by === country) out.set(x.foe, x.divisions);
  return out;
}
