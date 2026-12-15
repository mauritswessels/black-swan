# Black Swan

A grand-strategy game set in the world of 1936. You lead a real country through the 1930s and
the war that followed, and face what its leaders faced: armies, factories, money, allies and
public support. It is built to teach the history and the economics as you play.

> **Version 1.12: many players in one world.** The first step towards playing against your
> friends over the internet. Nothing changes on screen yet, and single-player plays exactly as
> in 1.11 (checked day by day). Inside, a game now has a list of players instead of one: up to
> eight people can each lead a country in the same Free-for-all, with their own news, decisions
> and end report, while the AI leads every other country. Offers of peace, alliances and calls
> to arms between two players become decisions on the other player's desk. Orders carry the day
> they take effect and the country that gave them, and tests prove that copies of the same game
> stay identical, even in Apple's JavaScript engine.
>
> **Version 1.11: the long last year.** A second balance pass for Story mode. Germany no longer
> collapses in the autumn of 1944: after Casablanca it fights for unconditional surrender, holds
> the Atlantic Wall, Italy and Berlin, raises the Volkssturm, and gives up only when most of
> Germany itself is lost, so the war in Europe now ends around the turn of 1944 and 1945 or
> later. Italy always changes sides in 1943, the Soviet summer offensive halts on the Vistula,
> and the U-boats fight the Battle of the Atlantic until the spring of 1943 instead of vanishing
> in 1940.
>
> **Version 1.10: the Pacific war.** In Story mode the war with Japan is now fought on the map.
> Japan moves into French Indochina in 1940 and 1941, America stops selling it oil, and Japan's
> oil reserve starts to run down. On 7 December 1941 its carriers strike Pearl Harbor and its
> armies land in Malaya, the Philippines, Borneo and the East Indies, with Siam at its side. The
> Dutch fight on from the East Indies as a government in exile. Then the Americans and
> Australians come back island by island, American submarines sink the tankers bringing oil
> home, and Japan surrenders once its outer islands are gone and the Soviet Union attacks
> Manchuria. Aircraft carriers are a new ship type, and aid to China is limited to what the
> Burma Road and later the Hump airlift could carry. If you lead America the embargo is your
> decision; if you lead Japan, the attack is yours.
>
> **Version 1.9: America and the Atlantic.** The United States and the Dominions (Canada,
> Australia, New Zealand and South Africa) now play their part in Story mode, and America is a
> great power you can lead. It starts neutral: its people want to stay out, and Congress will
> not vote for war until war support reaches 60. Cash and Carry, Destroyers for Bases, the
> first peacetime draft and the Lend-Lease Act come on their real dates (as decisions if you
> lead America). Lend-Lease is now shipped for real: America sets aside a share of what its
> arms factories make, and convoys carry it to Britain across the North Atlantic, to the
> Soviet Union by the Arctic, the Pacific and Iran, and to China, where U-boats and raiders can
> sink it. After Pearl Harbor Germany declares war on America, American troops land in North
> Africa (Operation Torch), Sicily, Italy, Normandy and Provence, and the Dominions send
> divisions to Britain and Egypt.
>
> **Version 1.8: the war in China.** In Story mode Japan, China, the Chinese Communists,
> Manchukuo and Mongolia now play their part: the Xi'an Incident, the Marco Polo Bridge, the
> landings at Shanghai and Canton, the border battles with the Red Army at Lake Khasan and
> Khalkhin Gol, and China's war paid for with the printing press. The Soviet Far East army
> stands on the map facing Japan.
>
> **Version 1.7: the world map.** The map now covers the whole world, about 600 provinces and
> 56 sea zones, and wraps around: scroll right past Japan and you reach California. In
> Free-for-all every one of the 71 countries plays. Games saved before 1.7 still load, as
> Europe-only games.
>
> **Version 1.2.** The finished Mac app, now with a front line that moves inside each province. Lead one of six great powers in Story mode, or any
> country with an army in Free-for-all, from 1936 or September 1939: armies, a navy and air force,
> factories and war finance, research, diplomacy and 53 history cards. The app updates itself
> from GitHub, keeps its saves as files, and has a Settings screen. New to the game? Press
> **Learn to play** on the title screen.
>
> New in 1.2: the front creeps. When you attack a province, a band in your colour grows into
> it day by day, slides back on a bad day, and the province is yours only when the band
> reaches the far side. Great rivers stall an attack until a bridgehead is won, the autumn
> rains and the spring thaw turn the east to mud, trapped armies are ringed on the map with a
> count, a war replay plays the whole war back in a minute (key V), and the guns rumble when
> battles are near.
>
> New in 1.1: a war of attrition, soldiers paid by what a worker earns, and wartime finance
> as it really worked (forced saving, an interest rate capped below inflation, compulsory
> loans in the Soviet Union).

## Installing the Mac app

1. Open the [latest release](../../releases/latest) on GitHub and download `Black.Swan_..._universal.dmg`.
2. Open the .dmg and drag **Black Swan** into Applications.
3. The first time, macOS says it cannot check the app, because it is not signed with a paid
   Apple Developer account. Open **System Settings → Privacy & Security**, scroll down and press
   **Open Anyway** next to Black Swan. (Or, in Terminal:
   `xattr -dr com.apple.quarantine "/Applications/Black Swan.app"`.) You only do this once:
   updates install without asking again.

From then on the app looks for a new version each time it opens. When there is one, the title
screen shows what is new; press **Update and restart**. Your game is saved first. You can also
use **Black Swan → Check for Updates…** in the menu bar, or Settings.

Your saves are files in `~/Library/Application Support/app.blackswan.game/saves` (Settings →
Saves → Show in Finder). Copy them to another Mac to carry a game over.

## How to play

**Start with Learn to play** (key **L** on the title screen). The eleven lessons take about 47
minutes in all, and you can take them in any order. Everything below is what they teach.

1. Choose **Story** or **Free-for-all**, then a start (1 January 1936, or 1 September 1939)
   and a country. The clock starts paused. In Story mode press **C** for the Chronicle: your
   chapter, its objectives and the history cards. A card stops the clock when it arrives;
   press Space to carry on. Press **O** at any time for the report that sets your game beside
   the real history.
2. Press **P** for Production. Your military factories are already making equipment. When a
   line has enough for a division, press **Raise**. Set some civilian factories aside and
   build a military factory.
3. Press **E** for the Economy. The budget shows what everything costs each month. The
   numbers in the top bar open the same panels.
4. Press **T** for Research and put each research team on a technology. Press **N** for the
   National plan and start one. A gold dot on the rail means a team is idle or no plan is
   running. Click any technology or plan to read what it does and what really happened.
5. Press **W** for the Home front: stability and war support, and the reasons behind each.
6. Press **D** for Diplomacy: world tension, your treaties, your wars, the causes for war you
   hold, and the latest news of the world. Click any country there, or its name on the map, to
   open it in the sidebar: how it sees you and why, its allies and protectors, and everything
   you can do with it.
7. From a country's sidebar you can send a diplomatic mission, propose an alliance or a
   non-aggression pact, guarantee its independence, build a case for war, send an ultimatum
   (if you have a claim on it), or declare war. Each button says why it is blocked when it is.
8. When another country needs your answer (an ally is attacked, a country you protect gets an
   ultimatum, someone offers peace), the clock stops and the question opens in the sidebar.
   You have seven days; after that the answer shown as the default is given for you.
9. Click one of your counters, for example `FRA 4`, to select those divisions. Shift-click
   adds another counter. Right-click a province to send them there (two-finger click on a
   trackpad): on enemy land that is an attack, at once. Or press **G** and click any province.
   The sidebar shows the **outlook** of an attack.
   Click the crossed swords to follow a battle: the **front line** bar (and the band on the
   map) shows how far your divisions have got. The province changes hands when it reaches
   the far side. Send divisions further than the next province and they do not wait for it
   to fall: once the fight there is going well, the ones not needed push on into the next
   province (tanks first) while the rest finish the fight behind them, so one attack bites
   into several provinces at once. If the fight behind them is lost, they come back.
10. **Armies.** Moving every division by hand gets slow in a big war. Hold Shift and drag a
    box around divisions, then press **A**: they become an army with a flag on the map and a
    number key (1 to 9). Drag the flag onto an enemy province to **push** toward it, onto a
    border to **hold** it, onto your own land behind the front to wait in **reserve**; or use
    the buttons in its sidebar, which also has **fall back**, the pace of a push (careful,
    steady, all-out), a **commander** (real generals, each with one trait) and the option to
    send new divisions to it. Two armies pushing at one place from different sides are a
    **pincer**: the map counts the enemy divisions it would cut off.
11. To end a war, open the enemy's sidebar and offer peace: back to the old borders, or each
    keeps what it holds. It shows the war score and whether they are likely to accept. A
    country that loses 60% of its own land's victory points surrenders (40% once its capital
    has fallen, or the capital and 10% more if that is higher); you then choose to
    occupy it, annex it or set up a friendly government.
12. **The attack menu.** Right-click a province that is not yours with nothing selected, or
    Shift-right-click it (or click **Ways to attack** in its sidebar), and every way to hit it appears, each with a short preview of how it would
    go: **attack by land**, **push with an army**, **land from the sea**, **drop
    paratroopers**, **support from the air** (bombers aimed at that one battle), **win the
    sky** (fighters), **bomb the factories**, **scout** (a plane shows what is there), **shell
    the coast** and **guard the sea** (warships), or a **joint attack** that times all of it:
    the divisions go in once the wings are ready and the fleets are in place. Options you
    cannot use are greyed, with the reason. Paratroopers need the Airborne forces research.
    Dashed lines on the map show where your wings and ships are aimed.

13. Press **F** for the Navy and air force, and switch the map to **Air and sea** (bottom
    left). You do not steer ships or aircraft: give each fleet a sea zone and a mission
    (patrol, escort convoys, raid convoys, stay in port), and each air wing a base and a
    mission (air superiority, ground support, strategic bombing, naval strike). Click a fleet
    or an air base on the map to open it; right-click a sea zone or a province to send it
    there.
14. To cross the sea, select divisions standing on a coast, press **B** (Go by sea) and click
    another coast. A friendly shore takes a few days. An enemy shore is a landing: it takes
    two weeks to prepare, you must control the sea zone off the beach, and the troops fight at
    60% as they come ashore.
15. Aircraft and ships are built on production lines like everything else (Production, **P**).
    Your lines for them start empty, so move some factories there before a war.

Tips for the sea and the air: whoever has twice the other side's naval strength in a zone
controls it. Control lets you land troops there and cuts the enemy's trade through it by 90%.
If you live by imports, as Britain does, keep a fleet on Escort along your trade route or
submarines will starve your factories and shops; the news line warns you. Fighters reach 400
km and bombers 800 km from their base, so move your wings forward as the front moves. The side
with 1.5 times the other's air strength over a battle hits 15% harder. Bombers aimed at one
battle add about 3 damage a day each and stop the defenders digging in; warships shelling a
coast add up to 20.

Tips for diplomacy: in Story mode you need a cause for war (a claim, a case you have built, a
refused ultimatum, or a promise to keep). A democracy can only build a case against a country
that has already broken the peace, or once world tension reaches 50, and can only hand out
guarantees once tension reaches 25. That is why Britain and France were slow in the 1930s. A
guarantee from a country that looks ready to fight makes the target refuse an ultimatum; a
guarantee nobody believes does not. Every aggressive move raises world tension, and tension
makes every other country arm faster.

Tips for the war: an attack needs about 2 to 1. Attack from several provinces at once, bring
artillery against dug-in defenders, and do not stack more divisions in a province than it can
feed (see the Supply map mode). Allies may march through each other's land and use each
other's depots. Avoid attacking across the great rivers drawn in blue unless you must, expect
a long siege at a fortress city such as Warsaw, and plan around the seasons: mud in the east from mid-October to late November and from
mid-March to the end of April, snow from December to February, heat in the desert in
summer. When the map rings a pocket in red, those divisions are cut off: break out fast.

Tips for the money: there is no free way to pay. Taxes above 25% cost stability. Bonds are
painless until the debt and its interest pile up. Printing is painless for about three months,
then prices take off, and once people expect inflation it is slow to stop. A mix, with
rationing, usually hurts least. The sidebar tells you why each number is what it is.

Tips for the home front: war support decides how wide a conscription law you can bring in and
how much tax people will bear in wartime. A country that is attacked rallies; one that starts a
war does not. Research what is due now rather than what is years ahead of its time, and
remember that a national plan's real price is the other plans you are not running.

The earlier central bank game is kept, complete and playable, on the branch
[`central-bank-v0.2`](../../tree/central-bank-v0.2).

## Running it in the browser (fastest, for development)

You need [Node.js](https://nodejs.org) 20 or newer. Then, in this folder:

```bash
npm install          # once
npm run dev          # opens the game in your browser
npm test             # run the unit tests
npm run balance      # run the bot playtests (wars, finance, history to 1945) and write docs/balance-stage-l.md
npm run typecheck    # check the types
npm run build:map    # rebuild the 1936 map from Natural Earth data (rarely needed)
```

The rules and every number behind them are in [MODEL.md](MODEL.md). The latest balance report
is [docs/balance-stage-o.md](docs/balance-stage-o.md). For balance work, `node scripts/sweep.mjs <label> <1936|1939> <runs>`
plays many whole Story-mode wars side by side (scripts/track.ts, one run each) and prints when
Poland, France, Greece, Moscow, Italy, Germany and Japan fell in each (scripts/collapse.ts
follows the end of Germany week by week); runs differ a lot from seed to
seed, so compare at least eight seeds before and after a change.

## Running it as a Mac app from the code

To play, install the app (above). To work on the game, run it from the code. The app is made
with [Tauri](https://tauri.app), which wraps the game in a native Mac window.

One-time set-up:

1. Xcode command line tools: `xcode-select --install` (skip if Xcode is already installed).
2. Rust: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`, then open a new Terminal window.

Then:

```bash
npm install
npm run app          # opens Black Swan in its own window (first run takes a few minutes)
npm run app:build    # builds Black Swan.app and a .dmg on your Mac
```

The copy started with `npm run app` uses the same save files as the installed app. It does not
update itself; `npm run update` (below) brings it up to date.

### Getting the newest version

After a pull request is merged on GitHub, one command brings your Mac up to date and opens the
app:

```bash
npm run update       # pull the newest code, install new libraries, open the app
```

Add `-- --browser` to open it in the browser instead, or `-- --no-start` to only update. If you
have edited files yourself, it stops and tells you how to keep or discard them first.

An app built with `npm run app:build` is at `src-tauri/target/release/bundle/macos/Black Swan.app`.
Built on your own Mac, it opens without the Open Anyway step.

### Releasing a new version

1. `npm run set-version -- 1.0.1` puts the new number in package.json, package-lock.json,
   Cargo.toml and Cargo.lock (a test checks they agree).
2. Add a section at the top of CHANGELOG.md that starts with `## 1.0.1: ` and a short title.
   It becomes the release notes and the text on the update card.
3. Merge to main. The **Release** workflow on GitHub sees a version with no release yet,
   builds Black Swan for Apple Silicon and Intel Macs on one of GitHub's Macs (about 15
   minutes), and publishes the release. Every installed copy then offers the update.

Every pull request runs the **Checks** workflow: tests, types, the web build, and the Mac app,
which is built and opened on a GitHub Mac to see that it starts.

**The signing key (set up once).** Updates are signed so that the app only installs builds
made by this project. The public half of the key is in `src-tauri/tauri.conf.json`
(`plugins.updater.pubkey`). The private half is the repository secret
`TAURI_SIGNING_PRIVATE_KEY` (GitHub → Settings → Secrets and variables → Actions). It never
goes in the code. Keep a copy somewhere safe: if it is lost, a new key pair has to be made, and
every installed copy then needs one manual reinstall.

## Keys

| Key | Does |
| --- | --- |
| L | On the title screen: Learn to play |
| Space | Pause or resume |
| Shift + 1 to 5 | Game speed |
| . | Advance one day while paused |
| Click | Select your divisions, or open the details of anything else |
| Shift-click | Add another of your counters to the selection |
| Shift-drag | Draw a box to select all your divisions inside it |
| A | Form an army from the selected divisions (with none selected: your armies) |
| 1 to 9 | Select an army; press again to look at it on the map |
| Drag a flag | Give an army a new front (enemy province: push; border: hold; your land: reserve) |
| Right-click | Send the selected divisions or army there, attacking on the way. With nothing selected, on a province that is not yours: the attack menu |
| Shift + right-click | The attack menu, even with divisions selected |
| G | Move or attack: then click the destination or type its name |
| H | Halt the selected divisions |
| Tab | Step through your stacks of divisions (while the map has the focus) |
| Arrows, + and - | Move and zoom the map (or drag, scroll and pinch) |
| R | Battle reports |
| P | Production: factories, new divisions, manpower |
| E | Economy: budget, taxes, debt and inflation |
| T | Research: technologies and research teams |
| N | National plan |
| W | Home front: stability and war support |
| D | Diplomacy: tension, treaties, wars and world news |
| F | Navy and air force: fleets, air wings, your trade by sea |
| B | Selected divisions: go by sea (then click a coast) |
| G | With a fleet or an air base open: choose where it goes on the map |
| C | Chronicle: chapters, objectives and history cards (Standings in Free-for-all) |
| O | Report: your game beside the real history |
| V | War replay: the front week by week, in about a minute |
| X | Codex |
| S | Save and load (3 slots plus an autosave) |
| M | Sound on or off |
| ⌘ , | Settings (Mac app; or the Settings button on the title screen and the rail) |
| ? | All shortcuts |
| Esc | Close the attack menu, a panel or the sidebar |
| N / F / C | Title screen: Story, Free-for-all, Continue |

## How the code is organised

```text
src/sim/          the game engine: pure TypeScript, no UI, fully testable
  world.ts        newWorld() and step(world, orders): one day at a time
  combat.ts       battles: daily rounds, the front line, retreat, surrender and battle reports
  rivers.ts       the great rivers and the borders they run along
  fortresses.ts   fortress cities (Warsaw), where attackers hit at 70%
  seasons.ts      snow, mud and desert heat, worked out from the date
  pockets.ts      divisions cut off from supply, grouped into pockets
  replay.ts       the front written down once a week, for the war replay
  upgrade.ts      bringing a world saved by an older version up to date
  supply.ts       depots, links home and how many divisions a province can feed
  war.ts          who is at war with whom
  diplomacy.ts    relations, pacts, world tension, causes for war, ultimatums, peace,
                  surrender and what happens to a conquered country
  agenda.ts       what each AI country wants and when (the real timetable of 1936 to 1941),
                  and the conditions that let the player change it
  story.ts        Story mode: history cards, decisions on real dates, Spain, Vichy,
                  surprise and the purge, the Far East army, Italy's change of sides,
                  arms for China, chapters, how a game ends
  america.ts      America and the Dominions in Story mode: neutrality, Cash and Carry,
                  Destroyers for Bases, Lend-Lease convoys and their routes, Pearl Harbor,
                  Germany's declaration of war, Torch and Case Anton
  operations.ts   the timetable of real expeditions and landings an AI country carries out,
                  how far Japan's armies go into China and the south by date, and the
                  borders Japan watches
  pacific.ts      the Pacific war in Story mode: Indochina, the oil embargo and Japan's oil,
                  Pearl Harbor and the southern attack, Siam, the Dutch government in exile,
                  island garrisons, the Soviet attack of 1945 and Japan's surrender
  pacificAi.ts    an AI country's Pacific landings, on their timetable
  scenario.ts     starting a game: the 1936 and September 1939 starts, and Free-for-all
  chapters.ts     the three chapters and each country's objectives
  opportunist.ts  Free-for-all: AI countries that look after themselves
  report.ts       the end report: this game beside the real history, and the scoreboard
  sea.ts          the 56 sea zones, crossing times, coasts, trade routes and who controls each zone
  navy.ts         fleets and missions, naval battles, convoys and blockade, troops by sea
  air.ts          air wings and missions, control of the sky, bombing
  forces.ts       ties the navy and the air force into the day: fire support, paratroopers
  strike.ts       the attack menu (every way to hit a province, with previews) and joint attacks
  aiForces.ts     how AI countries use their fleets, wings and transports
  economy.ts      factories, production lines, manpower, the budget, debt and inflation,
                  and the home front: stability and war support
  research.ts     the 25 technologies, research teams and how fast they work
  plans.ts        the 25 national plans
  mods.ts         adds up what research and finished plans change
  aiEconomy.ts    a simple finance minister for AI countries (it also picks research and plans)
  testeconomy.ts  finance playtests, used by the balance report
  ai.ts           the army commander for AI countries: fronts, offensives, encirclement
  armies.ts       the player's armies: Hold, Push, Fall back, Reserve, pincers
  commanders.ts   the 24 generals who can lead them, and their traits
  game.ts         advance(): one day with the players' orders, the AI leading every other country
  players.ts      the players (none, one, or up to eight with friends) and stamped orders
  intel.ts        what a country can see (fog of war)
  testwar.ts      AI against AI test wars, used by the balance report
  map.ts          the provinces (the 280 of Europe first, then the world), distances,
                  marching speeds and route finding
  countries.ts    the 71 countries of 1936, their starting armies and their industry
  types.ts        the shapes of all engine data
  rng.ts          seeded random numbers (same seed = same game)
src/content/map/  the 1936 map data (built by scripts/build-map.mjs)
src/content/      the codex and the history cards (history.ts)
src/save/         save slots (whole game state as JSON): files in the Mac app, local storage in a browser
src/native.ts     the bridge to the Mac app (save files, the menu, text size); does nothing in a browser
src/ui/           React screens, widgets, sound and the War Room theme
  map/            the Map table: shapes, colours and the map itself
  screens/        title, choose your country, the Map table, sidebar, overlays, Settings,
                  the war replay
  audio/          sound made in code: clicks, alarms, the map room hum and the guns
  settings.ts     the player's settings and their defaults
  seat.ts         which country the person at this computer leads
  updates.ts      checking for, downloading and installing a new version
  releaseNotes.ts release notes as plain text, and comparing version numbers
src-tauri/        the Mac app wrapper (Tauri): save files, the menu, updates, the icon
  tauri.release.conf.json  what the release build adds (signed update files)
.github/workflows/ checks.yml (every pull request) and release.yml (publishes new versions)
scripts/          build-map.mjs turns modern map data into 1936 provinces (map-cut.mjs
                  splits the big ones, map-rivers.mjs finds the river borders);
                  map-world.mjs adds the rest of the world;
                  build-sea.mjs draws the sea zones and works out the coasts;
                  update.mjs is `npm run update`; set-version.mjs is `npm run set-version`;
                  release-notes.mjs takes a version's notes from CHANGELOG.md;
                  engines.ts plays the same games in Node and in Bun (Apple's engine)
                  and writes every day's fingerprint; bots.ts plays countries for tests
tests/            unit tests
CHANGELOG.md      what each stage added
```

The rule that keeps this clean: nothing in `src/sim/` may import from the user interface.

## The map and its known gaps

The map is built from [Natural Earth](https://www.naturalearthdata.com) data, which is in the
public domain. That data shows today's regions, so `scripts/build-map.mjs` hands each region to
the country that held it in 1936 and merges regions into provinces. Since version 1.5 the
biggest provinces near the main fronts are split again, into 280 provinces in all: along
modern regions where there are several, otherwise with a gently wiggling line across the
province's long side. Since version 1.7 the rest of the world follows after them, 327 more
provinces (`scripts/map-world.mjs`), so the ids of the first 280 never change. Borders that ran
through the middle of a modern region, and those cuts, are therefore approximate:

- The Free City of Danzig is shown as part of Poland.
- The Polish-Soviet and Polish-German borders follow modern regional lines, so they are a few
  dozen kilometres off in places.
- Finnish Karelia (around Viipuri) is shown as Soviet.
- The Italian territories around Trieste, Zara and the Dodecanese are shown as Yugoslav or
  Greek, except Istria.
- Spanish Morocco is shown as part of French Morocco.
- Because Danzig and the Sudetenland are not provinces of their own, Germany's demand on
  Poland is Poznań, and Munich costs Czechoslovakia its forts, a fifth of its army and its
  arms works rather than land.
- Southern Bessarabia and Transnistria follow the modern Moldovan border.
- Tibet, Sinkiang and the provinces run by regional warlords are shown as part of Nationalist
  China. The Kwantung Leased Territory (Port Arthur and Dairen) is shown as part of Manchukuo.
- Tannu Tuva is shown as Soviet; Bhutan and the Indian princely states as part of British India.
- British Cameroon and Togo are shown as French, the New Hebrides as British, and Iceland as
  independent (it shared its king with Denmark).
- The smallest islands, most of the West Indies and of the Indian Ocean, are left off the map.
- The colonies and the Asian lands of the countries already on the Europe-only map (British
  India, French Indochina, Soviet Siberia and so on) hold none of their owners' industry or
  people yet, start without their divisions, and stay with their owner if it surrenders, so
  that the war in Europe plays as it did in 1.6. In a war between European countries the AI
  fights no war in them, ships its divisions over the European seas only, and supplies them on
  their own: a colony's depot feeds the colonies, not the homeland. Since 1.8 a European
  country at war with an Asian one (the Soviet Union against Japan) fights that war with the
  divisions it has beyond the old map, and its war in Europe with the rest.
- Terrain is a first pass and army sizes are rough; both get tuned in later stages.

## Plan

Version 1.0 completes the plan, 1.1 fixes the war economy, 1.2 makes the front move inside
each province, 1.3 adds armies with Hold and Push orders, 1.4 the right-click attack menu
for land, sea and air, 1.4.1 makes Poland hold out about as long as it really did, 1.5
brings the finer map of 280 provinces and deep attacks, 1.6 is a balance pass so that the
war in Europe lasts about as long as it really did, 1.7 the world map, 1.8 the war in China
1.9 America and the Atlantic, 1.10 the Pacific war, 1.11 a second balance pass and 1.12 many
players in one world (see CHANGELOG.md). Next: playing against friends over the internet, in
stages: 1.13 the lockstep engine (two windows on one Mac), 1.14 the relay server and lobby
(the first game with friends), 2.0 saves, rejoining and drop-outs, 2.1 Story mode with friends.

## History and symbols

The game uses real countries, borders and leaders as historical facts. It shows no Nazi or
fascist symbols, never makes atrocities a game mechanic, and describes them honestly in the
codex and history cards. The history cards (`src/content/history.ts`) use the well-established
dates and figures; where numbers are estimates or historians disagree, the card says so. If
you find a mistake in one, it is a bug: please fix it.
