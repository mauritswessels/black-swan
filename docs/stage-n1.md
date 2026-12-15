# Stage N1 (1.12.0): many players in one world

The first stage of the multiplayer plan. The simulation now has a list of players instead of
one, so up to eight people can each lead a country in the same Free-for-all. Nothing new is on
screen yet: the lockstep engine (two windows on one Mac) is N2, the relay server and lobby N3.

## What changed in the engine

- `World.player` (one country or null) became `World.players` (a list). `src/sim/players.ts`
  holds the list's rules: at most 8 players (`MAX_PLAYERS`), one country each, real countries,
  and Story mode for one player only until N5 (`playersProblem`, checked when a game starts).
- About 80 places in the simulation asked "is this the player?". Each now asks "is this one of
  the players?" (`isHuman`). The AI skips every player's country: its economy, diplomacy, army,
  historical agenda and the story's scripted moves. A player who has gone away gets no AI.
- Story mode's own decisions, chapters and ending follow the first player (`leadPlayer`).
- `advance(world, keyboardOrders, log)` takes a third argument: the order log, as `Stamped`
  orders (day, country, place in the log, order). Today's orders are carried out in the log's
  order, each checked against the country that gave it (`ownOrders(w, orders, country)`).
- Diplomacy: an offer of peace, a pact proposal or a call to arms to another player becomes a
  decision on that player's desk. Several players can have the same kind of decision from the
  same country at once (before, a second one was blocked). A refusal is told to the player who
  asked, as a news line only that player sees (`DipEvent.to`).
- The end report takes the player it is for (`report(w, me)`), and with friends lists every
  player's place (`rivals`).
- The screens ask `seat(world)` (src/ui/seat.ts) which country the person at this computer
  leads. In 1.12 that is always the first player; N2 gives each window its own.
- Save version 16. A save from 1.11 or before loads with its one player as a list of one
  (`upgradeWorld`), with the fields in the same order as a new game.

## Single-player is unchanged

Eight games were played with the code of 1.11.0 and with 1.12.0, writing the world's
fingerprint every day (the player field left out, since it changed shape). The AI plays the
player's country in none of them, and the player gives no orders, so the test covers every
place where the AI steps around the player.

| Game | Player | Days | Same every day |
| --- | --- | --- | --- |
| Story, 1936 | France | 500 | yes |
| Story, 1936 | Soviet Union | 600 | yes |
| Story, September 1939 | Germany | 450 | yes |
| Story, September 1939 | United States | 850 | yes |
| Story, September 1939 | Japan | 850 | yes |
| Story, September 1939 | none (AI only) | 850 | yes |
| Free-for-all, 1936 | United Kingdom | 400 | yes |
| Free-for-all, September 1939 | Italy | 400 | yes |

5,900 days in all, identical. Speed is unchanged (September 1939 with Germany, 400 days:
21.3 ms a day on 1.11.0, 21.7 on 1.12.0 on the same machine; the first pair of runs, 25.2 and
27.9, was noisier).

## Copies of one game stay the same

`tests/players.test.ts` plays a Free-for-all with eight bot players (scripts/bots.ts: they
march, change taxes, declare war, offer peace, propose pacts and answer decisions) for 150 days.
Their orders go into an order log, each landing 1 to 3 days after it was given. Three more
copies of the game get the same log shuffled, as a jittery network would deliver it, and every
copy has the reference world's fingerprint on every one of the 150 days.

## The same world in two JavaScript engines

The Mac app runs the game in Apple's engine (JavaScriptCore); the tests run it in Google's (V8,
in Node). `scripts/engines.ts` plays eight bots in a Free-for-all for a year and a September 1939
game for 300 days after its 1936 to 1939 prelude, and writes every day's fingerprint (667
lines). Node 22 and Bun 1.4.5 (JavaScriptCore) wrote identical files. A new GitHub check
("Same world in Node and in Apple's engine") runs this on every pull request.

## Tests

361 tests pass (12 new in tests/players.test.ts), plus the two speed tests. Note: on this
container the speed test for the summer of 1941 ran over its 45 ms limit for both 1.11.0
(45.7 ms) and 1.12.0 (47.6 ms); GitHub's runner is the one that counts.

## Left for later stages

- N2: the order log with a shared clock, order delay, pause and resume, fingerprint checks and
  repair, and two windows on one Mac.
- N3: the relay server, lobby and country pick.
- N5: Story mode with friends (per-player story decisions, chapters and history cards).
