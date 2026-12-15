/**
 * Stage N1 (1.12): many players in one world. Up to eight people each lead a country in the
 * same Free-for-all; every other country stays with the AI. Their orders travel stamped with
 * the day and the country (players.ts), and every copy of the world must stay the same.
 */
import { describe, expect, it } from 'vitest';
import { botLog } from '../scripts/bots';
import { aiDiplomacyOrders } from '../src/sim/agenda';
import { allAiEconomyOrders } from '../src/sim/aiEconomy';
import { allied } from '../src/sim/diplomacy';
import { advance, aiCountries, ownOrders, stampedOrders } from '../src/sim/game';
import { worldHash } from '../src/sim/hash';
import { opportunistOrders } from '../src/sim/opportunist';
import { byLog, isHuman, leadPlayer, MAX_PLAYERS, playersProblem, type Stamped } from '../src/sim/players';
import { report } from '../src/sim/report';
import { Rng } from '../src/sim/rng';
import { newGame } from '../src/sim/scenario';
import type { Order, World } from '../src/sim/types';
import { upgradeWorld } from '../src/sim/upgrade';
import { atWar } from '../src/sim/war';
import { applyOrders, newWorld } from '../src/sim/world';

const EIGHT = ['France', 'Germany', 'United Kingdom', 'Italy', 'Soviet Union', 'Poland', 'Spain', 'Turkey'];
const game = (players: string[], seed = 'n1') => newGame({ mode: 'freeForAll', start: '1936', players, seed });
/** Orders that bypass the players' check, for setting up a situation. */
const give = (w: World, ...orders: Order[]): World => applyOrders(w, orders);
const desk = (w: World, country: string) => w.diplomacy.decisions.filter((x) => x.country === country);

describe('the players', () => {
  it('a game has a list of them: none, one, or up to eight in Free-for-all', () => {
    expect(game([]).players).toEqual([]);
    expect(game(['France']).players).toEqual(['France']);
    const w = game(EIGHT);
    expect(w.players).toEqual(EIGHT);
    expect(EIGHT.every((c) => isHuman(w, c))).toBe(true);
    expect(isHuman(w, 'Belgium')).toBe(false);
    expect(leadPlayer(w)).toBe('France');
    expect(leadPlayer(game([]))).toBeNull();
  });

  it('no more than eight, one country each, real countries, and Story mode is for one', () => {
    expect(MAX_PLAYERS).toBe(8);
    expect(playersProblem('freeForAll', EIGHT)).toBeNull();
    expect(playersProblem('freeForAll', [...EIGHT, 'Greece'])).toMatch(/at most 8/i);
    expect(playersProblem('freeForAll', ['France', 'France'])).toMatch(/same country/);
    expect(playersProblem('freeForAll', ['Atlantis'])).toMatch(/no country/);
    expect(playersProblem('story', ['France', 'Germany'])).toMatch(/Story mode is for one player/);
    expect(playersProblem('story', ['France'])).toBeNull();
    expect(() => game([...EIGHT, 'Greece'])).toThrow();
    expect(() => newGame({ mode: 'story', start: '1936', players: ['France', 'Germany'], seed: 'x' })).toThrow();
  });

  it('the AI leads every country but the players', () => {
    let w = game(EIGHT);
    w = give(w, { type: 'declareWar', by: 'Germany', on: 'Poland' }, { type: 'declareWar', by: 'Belgium', on: 'Netherlands' });
    expect(aiCountries(w)).toEqual(['Belgium', 'Netherlands']); // Germany and Poland are both players
    for (let d = 0; d < 40; d++) w = advance(w);
    // No AI orders for a player's country: not its economy, nor its diplomacy, nor its army.
    const by = (o: Order) => ('country' in o ? o.country : 'by' in o ? o.by : null);
    expect(allAiEconomyOrders(w).filter((o) => EIGHT.includes(by(o) ?? ''))).toEqual([]);
    expect([...aiDiplomacyOrders(w), ...opportunistOrders(w)].filter((o) => EIGHT.includes(by(o) ?? ''))).toEqual([]);
    expect(aiCountries(w).filter((c) => EIGHT.includes(c))).toEqual([]);
    // A player who gives no orders (gone away) keeps the settings they left: no AI takes over.
    const tax = w.economies.Germany.taxRate;
    const factories = (x: World) => Object.values(x.economies.Germany.lines).map((l) => l.factories);
    const lines = factories(w);
    for (let d = 0; d < 60; d++) w = advance(w);
    expect(w.economies.Germany.taxRate).toBe(tax);
    expect(factories(w)).toEqual(lines);
  });
});

describe('orders from many players', () => {
  it('each player can command only their own country', () => {
    const w = game(['France', 'Germany']);
    const french = w.units.find((u) => u.owner === 'France')!;
    const german = w.units.find((u) => u.owner === 'Germany')!;
    const move = (u: typeof french): Order => ({ type: 'move', unit: u.id, to: u.at });
    expect(ownOrders(w, [move(french), move(german)], 'France')).toEqual([move(french)]);
    expect(ownOrders(w, [move(french), move(german)], 'Germany')).toEqual([move(german)]);
    expect(ownOrders(w, [{ type: 'setTax', country: 'Germany', rate: 0.5 }], 'France')).toEqual([]);
    expect(ownOrders(w, [{ type: 'declareWar', by: 'Germany', on: 'Poland' }], 'France')).toEqual([]);
    // A country nobody plays cannot be commanded at all, and in single-player the keyboard's orders are the first player's.
    expect(ownOrders(w, [{ type: 'setTax', country: 'Italy', rate: 0.5 }], 'Italy')).toEqual([]);
    expect(ownOrders(w, [move(french), move(german)])).toEqual([move(french)]);
  });

  it('stamped orders are carried out on their day, in the order of the log, each for its own country', () => {
    const w = game(['France', 'Germany']);
    const log: Stamped[] = [
      { day: 1, country: 'France', seq: 3, order: { type: 'setTax', country: 'France', rate: 0.4 } },
      { day: 0, country: 'Germany', seq: 2, order: { type: 'setTax', country: 'Germany', rate: 0.3 } },
      { day: 0, country: 'France', seq: 1, order: { type: 'setTax', country: 'France', rate: 0.2 } },
      // Signed by France, but for Germany: thrown away.
      { day: 0, country: 'France', seq: 4, order: { type: 'setTax', country: 'Germany', rate: 0.6 } },
    ];
    expect(stampedOrders(w, log)).toEqual([log[2].order, log[1].order]);
    const next = advance(w, [], log);
    expect(next.economies.France.taxRate).toBe(0.2);
    expect(next.economies.Germany.taxRate).toBe(0.3);
    expect(advance(next, [], log).economies.France.taxRate).toBe(0.4);
    expect([...log].sort(byLog).map((s) => s.seq)).toEqual([1, 2, 4, 3]);
  });

  it('eight copies of a game with eight players stay the same every day, however the orders arrive', () => {
    const DAYS = 150;
    const COPIES = 3;
    // The order log as the relay will keep it: every bot's orders, numbered as they arrive.
    let ref = game(EIGHT, 'twins');
    const log: Stamped[] = [];
    const next = { seq: 0 };
    const refHashes: string[] = [];
    for (let d = 0; d < DAYS; d++) {
      log.push(...botLog(ref, 'twins', next));
      ref = advance(ref, [], log);
      refHashes.push(worldHash(ref));
    }
    // Each copy gets the same orders, but shuffled, as a jittery network would deliver them,
    // and only the ones already sent by that day.
    for (let c = 0; c < COPIES; c++) {
      const rng = new Rng(1000 + c);
      const arrived = [...log];
      for (let i = arrived.length - 1; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        [arrived[i], arrived[j]] = [arrived[j], arrived[i]];
      }
      let w = game(EIGHT, 'twins');
      for (let d = 0; d < DAYS; d++) {
        w = advance(w, [], arrived.filter((s) => s.day === w.day));
        expect(worldHash(w), `copy ${c}, day ${d}`).toBe(refHashes[d]);
      }
    }
    // The bots really did play: wars, moves and answers.
    expect(log.length).toBeGreaterThan(500);
    expect(log.some((s) => s.order.type === 'declareWar')).toBe(true);
    expect(log.some((s) => s.order.type === 'decide')).toBe(true);
    expect(ref.units.some((u) => EIGHT.includes(u.owner) && u.path.length)).toBe(true);
  }, 120_000);
});

describe('diplomacy between players', () => {
  const atWarFG = () => give(game(['France', 'Germany', 'United Kingdom']), { type: 'declareWar', by: 'Germany', on: 'France' });

  it('an offer of peace from one player is a decision on the other player\'s desk', () => {
    let w = atWarFG();
    expect(atWar(w, 'France', 'Germany')).toBe(true);
    w = advance(w, [], [{ day: w.day, country: 'Germany', seq: 0, order: { type: 'offerPeace', by: 'Germany', to: 'France', terms: 'white' } }]);
    const offer = desk(w, 'France').find((x) => x.kind === 'peace');
    expect(offer?.from).toBe('Germany');
    expect(desk(w, 'Germany').some((x) => x.kind === 'peace')).toBe(false);
    // Germany cannot answer for France.
    const wrong = advance(w, [], [{ day: w.day, country: 'Germany', seq: 1, order: { type: 'decide', by: 'France', id: offer!.id, option: 0 } }]);
    expect(atWar(wrong, 'France', 'Germany')).toBe(true);
    // France refuses: the war goes on, and only Germany hears it.
    const refused = advance(w, [], [{ day: w.day, country: 'France', seq: 1, order: { type: 'decide', by: 'France', id: offer!.id, option: 1 } }]);
    expect(atWar(refused, 'France', 'Germany')).toBe(true);
    const line = refused.diplomacy.log.find((e) => e.text.startsWith('France refuses your offer of peace'));
    expect(line?.to).toBe('Germany');
    // France accepts: peace.
    const accepted = advance(w, [], [{ day: w.day, country: 'France', seq: 1, order: { type: 'decide', by: 'France', id: offer!.id, option: 0 } }]);
    expect(atWar(accepted, 'France', 'Germany')).toBe(false);
  });

  it('pacts and calls to arms between players are decisions too', () => {
    let w = atWarFG();
    const say = (country: string, order: Order) => (w = advance(w, [], [{ day: w.day, country, seq: 0, order }]));
    say('France', { type: 'propose', by: 'France', to: 'United Kingdom', pact: 'alliance' });
    const proposal = desk(w, 'United Kingdom').find((x) => x.kind === 'proposal');
    expect(proposal?.from).toBe('France');
    expect(allied(w.diplomacy, 'France', 'United Kingdom')).toBe(false);
    say('United Kingdom', { type: 'decide', by: 'United Kingdom', id: proposal!.id, option: 0 });
    expect(allied(w.diplomacy, 'France', 'United Kingdom')).toBe(true);
    say('France', { type: 'callAlly', by: 'France', ally: 'United Kingdom', against: 'Germany' });
    const call = desk(w, 'United Kingdom').find((x) => x.kind === 'call');
    expect(call?.about).toBe('Germany');
    say('United Kingdom', { type: 'decide', by: 'United Kingdom', id: call!.id, option: 1 });
    expect(atWar(w, 'United Kingdom', 'Germany')).toBe(false);
    expect(w.diplomacy.log.find((e) => /United Kingdom will not join your war/.test(e.text))?.to).toBe('France');
  });

  it('two players at war with the same AI country each get their own offer of peace', () => {
    let w = give(game(['France', 'United Kingdom']), { type: 'declareWar', by: 'Italy', on: 'France' }, { type: 'declareWar', by: 'Italy', on: 'United Kingdom' });
    w = give(w, { type: 'offerPeace', by: 'Italy', to: 'France', terms: 'white' }, { type: 'offerPeace', by: 'Italy', to: 'United Kingdom', terms: 'white' });
    expect(desk(w, 'France').filter((x) => x.kind === 'peace' && x.from === 'Italy')).toHaveLength(1);
    expect(desk(w, 'United Kingdom').filter((x) => x.kind === 'peace' && x.from === 'Italy')).toHaveLength(1);
  });

  it('a decision nobody answers takes its fallback when the time runs out', () => {
    let w = atWarFG();
    w = advance(w, [], [{ day: w.day, country: 'Germany', seq: 0, order: { type: 'offerPeace', by: 'Germany', to: 'France', terms: 'white' } }]);
    for (let d = 0; d < 8; d++) w = advance(w);
    expect(desk(w, 'France')).toEqual([]);
    expect(atWar(w, 'France', 'Germany')).toBe(true); // the fallback is to refuse
  });
});

describe('each player sees their own game', () => {
  it('the report is written for the player who reads it, with every player\'s place', () => {
    const w = game(['France', 'Germany', 'Italy']);
    const fr = report(w, 'France');
    const de = report(w, 'Germany');
    expect(fr.player).toBe('France');
    expect(de.player).toBe('Germany');
    expect(fr.verdict).toMatch(/^France/);
    expect(de.verdict).toMatch(/^Germany/);
    expect(fr.economy?.debt).toBe(Math.round(w.economies.France.debt));
    expect(fr.rivals.map((r) => r.country).sort()).toEqual(['France', 'Germany', 'Italy']);
    expect(fr.rivals.map((r) => r.place)).toEqual([...fr.rivals.map((r) => r.place)].sort((a, b) => a - b));
    expect(report(game(['France'])).rivals).toEqual([]);
  });
});

describe('saves from before 1.12', () => {
  it('one player becomes a list of one, and no player an empty list', () => {
    const w = newWorld('story', 'old-save');
    const { players: _, mode, ...rest } = w;
    const old = (player: string | null) => JSON.parse(JSON.stringify({ mode, player, ...rest })) as World;
    expect(upgradeWorld(old('France')).players).toEqual(['France']);
    expect(upgradeWorld(old(null)).players).toEqual([]);
    expect('player' in upgradeWorld(old('France'))).toBe(false);
    // The fields stay in the same order as in a new game, so a loaded game has the same fingerprint as one never saved.
    expect(Object.keys(upgradeWorld(old('France')))).toEqual(Object.keys(upgradeWorld({ ...w, players: ['France'] })));
    expect(upgradeWorld({ ...w, players: ['France', 'Germany'] }).players).toEqual(['France', 'Germany']);
  });
});
