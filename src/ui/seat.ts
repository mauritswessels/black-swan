import { leadPlayer } from '../sim/players';
import type { World } from '../sim/types';

/**
 * The country the person at this computer leads, or null when nobody does (a game the AI plays
 * alone). Everything on screen (news, decisions, the report, which divisions you can move) is
 * shown for this country. In single-player it is the only player; a game with friends (1.13 on)
 * picks it for each computer.
 */
export const seat = (w: World | null | undefined): string | null => (w ? leadPlayer(w) : null);
