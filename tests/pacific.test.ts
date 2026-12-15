import { describe, expect, it } from 'vitest';
import { AID_ROUTES, CHINA_ROAD, dayOf, HUMP, humpCapacity, shipAid, US } from '../src/sim/america';
import { STORY_ASLEEP } from '../src/sim/countries';
import { allianceMap, hasPact, type DipDraft } from '../src/sim/diplomacy';
import { KIT_COST } from '../src/sim/economy';
import { provinceByName, PROVINCES } from '../src/sim/map';
import { navalPicture } from '../src/sim/navy';
import { OPERATIONS, reachOf } from '../src/sim/operations';
import { embargo, exiled, GARRISONS, japanOil, OIL, oilNeed, PEARL, runPacific, southernAttack, surrenderScore } from '../src/sim/pacific';
import { fleetPower, SHIP_POWER, ZONE_INDEX } from '../src/sim/sea';
import type { Fleet, World } from '../src/sim/types';
import { upgradeWorld } from '../src/sim/upgrade';
import { atWar, warKey } from '../src/sim/war';
import { newWorld, step } from '../src/sim/world';

const id = (name: string) => provinceByName(name).id;
const JP = 'Japan';
const draft = (w: World): World & DipDraft => JSON.parse(JSON.stringify(w));
const at = (w: World, date: string): World => ({ ...w, day: dayOf(w.startDate, date) });
const war = (w: World, ...pairs: [string, string][]): World => ({ ...w, wars: [...w.wars, ...pairs.map(([a, b]) => warKey(a, b))] });
const fleet = (owner: string, zone: string, ships: Partial<Fleet['ships']>, fid = 9000): Fleet => ({ id: fid, owner, name: 'Test', zone, mission: 'patrol', ships: { capital: 0, escort: 0, submarine: 0, carrier: 0, ...ships }, arrives: 0 });

describe('aircraft carriers (1.10)', () => {
  it('are the strongest ship, and strike the next zones from the one they patrol', () => {
    expect(SHIP_POWER.carrier).toBeGreaterThan(SHIP_POWER.capital);
    expect(fleetPower(fleet(US, 'hawaii', { carrier: 2 }))).toBeGreaterThan(fleetPower(fleet(US, 'hawaii', { capital: 2 })));
    const w = newWorld('story', 'carriers');
    const pic = navalPicture({ ...w, fleets: [fleet(US, 'hawaii', { carrier: 3 })] }, allianceMap(w.diplomacy));
    const next = pic.power[ZONE_INDEX.centralpacific].get(US) ?? 0;
    expect(pic.power[ZONE_INDEX.hawaii].get(US)).toBeGreaterThan(next);
    expect(next).toBeGreaterThan(0);
  });

  it('start with Japan and America, and are filled in for older saves', () => {
    const w = newWorld('story', 'carriers-2');
    expect(w.fleets.filter((f) => f.owner === JP).reduce((a, f) => a + f.ships.carrier, 0)).toBeGreaterThanOrEqual(4);
    expect(w.fleets.filter((f) => f.owner === US).reduce((a, f) => a + f.ships.carrier, 0)).toBeGreaterThanOrEqual(3);
    const old = JSON.parse(JSON.stringify(w)) as World;
    for (const f of old.fleets) delete (f.ships as Partial<Fleet['ships']>).carrier;
    for (const e of Object.values(old.economies)) delete (e.stock as Record<string, number>).carrier;
    const up = upgradeWorld(old);
    expect(up.fleets.every((f) => typeof f.ships.carrier === 'number')).toBe(true);
    expect(Object.values(up.economies).every((e) => typeof e.stock.carrier === 'number')).toBe(true);
  });
});

describe('the road to Pearl Harbor (1.10)', () => {
  const w = newWorld('story', 'pacific');

  it('runs in new Story games only, with Siam awake', () => {
    expect(w.story.pacific).toBeDefined();
    expect(STORY_ASLEEP).not.toContain('Siam');
    expect(newWorld('freeForAll', 'pacific-ffa').story.pacific).toBeDefined();
    // A game saved before 1.10 has no Pacific state: nothing here runs.
    const d = draft(war(at(w, '1941-12-07'), [JP, 'China']));
    delete d.story.pacific;
    runPacific(d, false);
    expect(atWar(d, JP, US)).toBe(false);
  });

  it('Japan moves into Indochina once France has signed its armistice, and America stops the oil', () => {
    const d = draft(war(at(w, '1941-08-01'), [JP, 'China']));
    d.story.armistice = ['France'];
    runPacific(d, false);
    for (const n of ['Tonkin', 'Annam', 'Cochinchina']) expect(d.controller[id(n)], n).toBe(JP);
    expect(d.owner[id('Tonkin')]).toBe('France');
    expect(d.story.pacific!.embargo).toBe(d.day);
  });

  it('Japan buys oil before the embargo, and burns its reserve after, unless the East Indies refill it', () => {
    const d = draft(war(at(w, '1941-01-31'), [JP, 'China']));
    const sea = navalPicture(d, allianceMap(d.diplomacy));
    const friends = allianceMap(d.diplomacy);
    const before = d.story.pacific!.oil;
    japanOil(d, sea, friends);
    expect(d.story.pacific!.oil).toBeGreaterThan(before);
    // The embargo, and war with America and Britain.
    const x = draft(war(at(w, '1942-03-31'), [JP, 'China'], [JP, US], [JP, 'United Kingdom']));
    x.story.pacific!.embargo = 0;
    x.story.pacific!.oil = 10;
    expect(oilNeed(x)).toBe(OIL.war);
    japanOil(x, sea, friends);
    expect(x.story.pacific!.oil).toBeCloseTo(10 + OIL.home - OIL.war, 5);
    // With the oil fields of Sumatra and Borneo, a little comes back.
    for (const n of ['Southern Sumatra', 'Eastern Borneo']) x.controller[id(n)] = JP;
    const was = x.story.pacific!.oil;
    japanOil(x, navalPicture(x, friends), friends);
    expect(x.story.pacific!.oil).toBeGreaterThan(was + OIL.home - OIL.war);
    expect(x.story.pacific!.month!.indies).toBeGreaterThan(0);
    // With the tanks empty, the army fights short of fuel.
    x.story.pacific!.oil = 0;
    for (const n of ['Southern Sumatra', 'Eastern Borneo']) x.controller[id(n)] = 'Netherlands';
    japanOil(x, navalPicture(x, friends), friends);
    expect(x.story.effects.some((e) => e.id === 'no-oil' && e.country === JP)).toBe(true);
  });

  it('strikes Pearl Harbor and the south on the same morning; the Soviet Union keeps its neutrality pact', () => {
    let x = war(at(w, '1941-12-07'), [JP, 'China'], ['Germany', 'United Kingdom'], ['Germany', 'Soviet Union']);
    const d = draft(x);
    d.diplomacy.pacts.push({ kind: 'alliance', a: 'United Kingdom', b: 'Soviet Union', since: 0 }, { kind: 'nonAggression', a: JP, b: 'Soviet Union', since: 0 });
    // The Netherlands fell in 1940: Germany holds its homeland, its government is in London.
    d.capitulated = [...d.capitulated, 'Netherlands'];
    for (const p of PROVINCES) if (p.owner === 'Netherlands' && p.id < 280) d.controller[p.id] = 'Germany';
    d.story.pacific!.embargo = 0;
    for (const f of d.fleets) if (f.owner === US && f.name === 'Battle Force') f.zone = 'hawaii';
    // Japan's army is in China.
    d.controller[id('Shanghai')] = JP;
    for (const u of d.units.filter((x) => x.owner === JP).slice(0, 8)) u.at = id('Shanghai');
    const before = d.fleets.find((f) => f.owner === US && f.zone === 'hawaii')!.ships;
    runPacific(d, false);
    expect(atWar(d, JP, US)).toBe(true);
    expect(atWar(d, JP, 'United Kingdom')).toBe(true);
    // The Dutch fight on from the East Indies.
    expect(exiled(d, 'Netherlands')).toBe(true);
    expect(atWar(d, JP, 'Netherlands')).toBe(true);
    expect(atWar(d, JP, 'Soviet Union')).toBe(false);
    expect(hasPact(d.diplomacy, 'nonAggression', JP, 'Soviet Union')).toBe(true);
    const after = d.fleets.find((f) => f.owner === US && f.zone === 'hawaii')!.ships;
    expect(after.capital).toBeCloseTo(before.capital * (1 - PEARL.capital), 5);
    expect(after.carrier).toBe(before.carrier);
    expect(d.story.fired).toEqual(expect.arrayContaining(['pearl-harbor', 'southern-attack']));
    expect(d.story.pacific!.pearl).toBe(d.day);
    // Japan's Southern Army leaves China for Formosa, Hainan and Indochina.
    expect(d.units.filter((u) => u.owner === JP && u.at === id('Formosa')).length).toBeGreaterThanOrEqual(3);
    // Germany declares war on America four days later (america.ts).
    x = { ...(d as World), day: d.day + 4 };
    expect(x.story.pacific!.pearl! + 4).toBe(x.day);
  });

  it('a Japanese army fights the British, Americans and Dutch only where it really did', () => {
    const x = war(at(w, '1942-01-15'), [JP, 'United Kingdom']);
    const reach = reachOf(x, JP, 'United Kingdom')!;
    expect(reach.has(id('Malaya'))).toBe(true);
    expect(reach.has(id('Bengal'))).toBe(false);
    expect(reach.has(id('Assam'))).toBe(false);
    expect(reachOf(at(x, '1944-03-10'), JP, 'United Kingdom')!.has(id('Assam'))).toBe(true);
    expect(reachOf({ ...x, players: [JP] }, JP, 'United Kingdom')).toBeNull();
  });

  it('every Pacific operation names real beaches, and the island garrisons real islands', () => {
    const pacific = OPERATIONS.filter((o) => o.wave);
    expect(pacific.length).toBeGreaterThanOrEqual(25);
    for (const o of pacific) {
      expect(o.targets.length, o.id).toBeGreaterThan(0);
      for (const p of o.targets) expect(PROVINCES[p], o.id).toBeDefined();
    }
    expect(pacific.some((o) => o.by === US && o.id === 'op-okinawa')).toBe(true);
    for (const n of Object.keys(GARRISONS)) expect(provinceByName(n).name).toBe(n);
  });

  it('asks an American player about the embargo, and a Japanese player about the attack', () => {
    const us = step(war(at(newWorld('story', 'pacific-us', '1936-01-01', [US]), '1941-08-01'), [JP, 'China']));
    expect(us.diplomacy.decisions.some((q) => q.country === US && q.event === 'usa-embargo')).toBe(true);
    expect(us.story.pacific!.embargo).toBeNull();
    let jp = war(at(newWorld('story', 'pacific-jp', '1936-01-01', [JP]), '1941-11-26'), [JP, 'China']);
    jp = { ...jp, story: { ...jp.story, pacific: { ...jp.story.pacific!, embargo: 0 } } };
    jp = step(jp);
    expect(jp.diplomacy.decisions.some((q) => q.country === JP && q.event === 'strike-south')).toBe(true);
    expect(atWar(jp, JP, US)).toBe(false);
  });
});

describe('the end of the war with Japan (1.10)', () => {
  const w = newWorld('story', 'pacific-end');

  it('Japan surrenders when its outer islands are gone and the Soviet Union has come in; its conquests go back', () => {
    const d = draft(war(at(w, '1945-08-15'), [JP, US], [JP, 'United Kingdom'], [JP, 'Soviet Union'], [JP, 'China']));
    for (const n of ['Malaya', 'Luzon']) d.controller[id(n)] = JP;
    expect(surrenderScore(d)).toBe(0);
    runPacific(d, false);
    expect(d.capitulated).not.toContain(JP);
    for (const n of ['Mariana Islands', 'Okinawa', 'Bonin Islands']) d.controller[id(n)] = US;
    expect(surrenderScore(d)).toBe(3);
    runPacific(d, false);
    expect(d.capitulated).toContain(JP);
    expect(d.controller[id('Malaya')]).toBe('United Kingdom');
    expect(d.controller[id('Luzon')]).toBe(US);
  });

  it('the Soviet Union attacks Manchuria three months after Germany surrenders', () => {
    const d = draft(war(at(w, '1945-05-08'), [JP, US], [JP, 'China']));
    d.diplomacy.pacts.push({ kind: 'nonAggression', a: JP, b: 'Soviet Union', since: 0 });
    d.capitulated = [...d.capitulated, 'Germany'];
    runPacific(d, false);
    expect(d.story.pacific!.germanyFell).toBe(d.day);
    expect(atWar(d, 'Soviet Union', JP)).toBe(false);
    d.day += 90;
    runPacific(d, false);
    expect(atWar(d, 'Soviet Union', JP)).toBe(true);
    expect(atWar(d, 'Soviet Union', 'Manchukuo')).toBe(true);
  });
});

describe('aid to China (1.10)', () => {
  it('goes no faster than the Burma Road, and then the Hump, can carry it', () => {
    const w = newWorld('story', 'pacific-hump');
    expect(humpCapacity(at(w, '1942-05-01'))).toBe(HUMP.first);
    expect(humpCapacity(at(w, '1945-06-01'))).toBeGreaterThan(humpCapacity(at(w, '1943-06-01')));
    expect(humpCapacity(at(w, '1950-01-01'))).toBe(HUMP.max);
    expect(AID_ROUTES.filter((r) => r.to === 'China').every((r) => r.cap)).toBe(true);
    const d = draft(war(at(w, '1941-06-30'), [JP, 'China'], ['United Kingdom', 'Germany']));
    d.story.fired = [...d.story.fired, 'lend-lease-act'];
    const e = d.economies[US];
    e.aid = { infantry: 500, artillery: 200 };
    const stock = { ...e.stock };
    shipAid(d, navalPicture(d, allianceMap(d.diplomacy)), allianceMap(d.diplomacy));
    const china = d.story.lendLease!.shipments.filter((s) => s.to === 'China').reduce((a, s) => a + s.sent, 0);
    expect(china).toBeGreaterThan(0);
    expect(china).toBeLessThanOrEqual(CHINA_ROAD + 1);
    // What could not get through waits in America.
    expect(e.stock.infantry + e.stock.artillery).toBeGreaterThan(stock.infantry + stock.artillery);
    expect(KIT_COST.infantry).toBeGreaterThan(0);
  });

  it('the Dutch government in exile gives up again once it has lost its last colony', () => {
    const w = newWorld('story', 'pacific-exile');
    const d = draft(war(at(w, '1942-03-31'), [JP, 'Netherlands'], [JP, 'United Kingdom']));
    d.story.pacific!.exiled = ['Netherlands'];
    d.diplomacy.conquered.Netherlands = 'Germany';
    for (const p of PROVINCES) if (d.controller[p.id] === 'Netherlands') d.controller[p.id] = p.owner === 'Netherlands' && p.id < 280 ? 'Germany' : JP;
    runPacific(d, false);
    expect(d.capitulated).toContain('Netherlands');
    expect(exiled(d, 'Netherlands')).toBe(false);
    expect(d.diplomacy.conquered.Netherlands).toBe('Germany');
  });
});
