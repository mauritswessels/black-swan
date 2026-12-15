/**
 * The same game in two JavaScript engines (1.12). The Mac app runs the simulation in Apple's
 * engine (JavaScriptCore, in WebKit); the tests run it in Google's (V8, in Node). In a game with
 * friends every Mac must reach exactly the same world, so this plays a few games and writes the
 * world's fingerprint for every day. GitHub runs it in Node and in Bun (which uses
 * JavaScriptCore) and checks that the two files are the same.
 *
 *   npx vite-node scripts/engines.ts -- node.txt
 *   bun scripts/engines.ts bun.txt
 */
import fs from 'node:fs';
import { advance } from '../src/sim/game';
import { worldHash } from '../src/sim/hash';
import type { Stamped } from '../src/sim/players';
import { newGame } from '../src/sim/scenario';
import type { World } from '../src/sim/types';
import { botLog } from './bots';

const out = process.argv.slice(2).filter((a) => a !== '--')[0] ?? 'engines.txt';
const lines: string[] = [];
const started = Date.now();

/** Play `days` days, writing every day's fingerprint. Bots play the countries people lead. */
function play(label: string, w: World, days: number): void {
  const log: Stamped[] = [];
  const next = { seq: 0 };
  lines.push(`${label} start ${worldHash(w)}`);
  for (let d = 0; d < days; d++) {
    if (w.players.length) log.push(...botLog(w, label, next));
    w = advance(w, [], log);
    lines.push(`${label} ${w.day} ${worldHash(w)}`);
  }
}

// Eight friends in a Free-for-all.
play('ffa-8', newGame({ mode: 'freeForAll', start: '1936', players: ['France', 'Germany', 'United Kingdom', 'Italy', 'Soviet Union', 'Poland', 'Japan', 'United States'], seed: 'engines' }), 365);
// The AI alone through 1936 to 1939 (its world at the start), then the war from September 1939 with one player.
play('story-1939', newGame({ mode: 'story', start: '1939', players: ['Germany'], seed: 'engines' }), 300);

fs.writeFileSync(out, lines.join('\n') + '\n');
console.log(`${lines.length} lines in ${out}, ${((Date.now() - started) / 1000).toFixed(1)} s, last ${lines[lines.length - 1]}`);
