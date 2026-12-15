/**
 * The people playing (1.12): every country a person leads, and the orders they give.
 *
 * Up to 1.11 a game had one player (`World.player`). From 1.12 it has a list of them
 * (`World.players`): empty when the AI leads every country, one country in single-player, and
 * up to eight in a multiplayer Free-for-all. Every country not on the list is led by the AI, as
 * before. A country on the list never gets the AI, even when its player has gone away: its
 * armies keep their last orders and its economy its last settings.
 *
 * Multiplayer works by lockstep: every player's computer runs the whole world, and only orders
 * travel between them. Each order is stamped with the game day it takes effect on, the country
 * that gave it and its place in the order log (`Stamped`). Every computer applies the same
 * stamped orders on the same day in the same sequence, so every world stays the same.
 */
import { COUNTRIES } from './countries';
import type { Mode, Order, World } from './types';

/** The most people who can play one game together. */
export const MAX_PLAYERS = 8;

/** Is this country led by a person? */
export const isHuman = (w: Pick<World, 'players'>, country: string): boolean => w.players.includes(country);

/**
 * The first player: in single-player the only one. Story mode's history cards, chapters and
 * story decisions follow this player (Story with friends comes in a later version).
 */
export const leadPlayer = (w: Pick<World, 'players'>): string | null => w.players[0] ?? null;

/** Why a list of players cannot start a game, or null when it can. */
export function playersProblem(mode: Mode, players: string[]): string | null {
  if (players.length > MAX_PLAYERS) return `At most ${MAX_PLAYERS} players can play together.`;
  if (new Set(players).size !== players.length) return 'Two players cannot lead the same country.';
  const unknown = players.find((p) => !COUNTRIES.some((c) => c.name === p));
  if (unknown) return `There is no country called ${unknown}.`;
  if (mode === 'story' && players.length > 1) return 'Story mode is for one player. Play together in Free-for-all.';
  return null;
}

/** An order as it travels between the players' computers. */
export interface Stamped {
  /** The game day it is carried out on. */
  day: number;
  /** The country that gave it. Only orders for that country's own divisions, fleets, wings, economy and diplomacy count (game.ts ownOrders). */
  country: string;
  /** Its place in the order log: orders on the same day are carried out in this order. */
  seq: number;
  order: Order;
}

/** Stamped orders in the order they are carried out: by day, then by place in the log. Two orders never share a place. */
export const byLog = (a: Stamped, b: Stamped): number => a.day - b.day || a.seq - b.seq;

/** Today's orders from the log, in the order they are carried out. Orders for other days are left for their day. */
export const dueToday = (w: Pick<World, 'day'>, log: Stamped[]): Stamped[] => log.filter((s) => s.day === w.day).sort(byLog);
