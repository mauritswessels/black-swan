# Changelog

Versions from 1.0.0 on are numbered. Each one starts with a heading like `## 1.0.1: What it brings`;
that section becomes the notes on the GitHub release and on the update card in the app.

## 1.12.0: Many players in one world (2026-12-15)

The first step towards playing against your friends (Stage N1 of the multiplayer plan). Nothing
changes on screen yet, and single-player plays exactly as in 1.11: eight test games, 5,900 days
in all, gave the same world on every day. The report is docs/stage-n1.md.

- **A list of players.** A game used to have one player. It now has a list of them: none when
  the AI plays alone, one in single-player, and up to eight in a Free-for-all with friends
  (Story mode stays one player until a later version). Every country nobody plays is led by the
  AI, exactly as before. A country a person leads never gets the AI, even while its player is
  away: its armies keep their last orders and its economy its last settings.
- **Each player sees their own game.** Decisions land on the desk of the player they are for,
  and two players at war with the same country each get their own offer of peace. The news,
  and the end report with its verdict, are written for the player who reads them; with friends
  the report also lists every player's place.
- **Diplomacy between friends.** An offer of peace, an alliance, a non-aggression pact or a call
  to arms from one player to another is now a decision on the other player's desk, instead of
  an answer worked out by the AI. The one who asked hears the answer, and only they do.
- **Orders that travel.** Every order can now carry the game day it takes effect and the country
  that gave it, and is checked against that country: one player cannot move another's
  divisions or sign for another country, whatever their computer sends.
- **Saves.** The save format goes from version 15 to 16. Older saves load as before: their one
  player becomes a list of one.
- **Tests.** Copies of a Free-for-all with eight bot players, with their orders shuffled as a
  jittery network would deliver them, stay the same every day. A new GitHub check plays the
  same games in Node (Google's JavaScript engine) and in Bun (Apple's, as in the Mac app) and
  compares the world's fingerprint for every day.

## 1.11.0: The long last year (2026-12-15)

The second balance pass. In Story mode Germany no longer collapses in the autumn of 1944: it
now fights on into 1945, as it really did, and Japan's end moves later with it. The report is
docs/balance-stage-o.md.

- **Unconditional surrender.** From the Casablanca conference (January 1943) a fascist Germany
  at war with Britain or America gives up only when its enemies hold three quarters of its own
  land of 1936, Berlin included (or 85% without Berlin). Land it conquered no longer counts.
  Before, it surrendered the day Berlin fell, often with 250 divisions still in the field.
- **The Atlantic Wall.** From March 1942 an AI Germany keeps 6% of its divisions on the coast
  from Holland to the south of France, and from November 1943 (the West before the East) 15%.
  The D-Day landings now meet real defenders instead of an empty France.
- **Germany holds Italy.** When Mussolini falls, Germany rushes up to 16 divisions into Italy and
  keeps a guard there afterwards. After the armistice Italy's own army shrinks to the 8
  divisions of the Co-Belligerent Army that fought beside the Allies. The Allies no longer walk
  up an empty Italy into Austria.
- **Italy always changes sides.** Italy's armistice now happens even when its fascist
  government had already fallen in an earlier crisis (it was missed in about one run in five).
- **The Vistula halt.** The Soviet summer offensive outruns its supply on reaching the Vistula
  and attacks at about two thirds of its strength for five months, as in 1944.
- **The defence of Germany.** Once enemies stand on German soil, Germany keeps 10 divisions in
  Berlin and raises weak militia divisions (the Volkssturm) in the threatened provinces, up to
  48. Königsberg, Breslau, Budapest and Berlin are fortresses, as they were declared in 1944 and
  1945. Before, Berlin was often empty and could fall to a single deep thrust.
- **The Battle of the Atlantic.** The U-boats no longer vanish by the end of 1940: Germany builds
  a few more and escorts sink fewer, so the U-boats sink a large share of Britain's imports
  until the spring of 1943, when radar, escort carriers, long-range aircraft and broken codes
  turn the battle (Allied escorts count three times from April 1943).
- **Smaller fixes.** Germany sends a smaller army to Africa; the Indian Army grows faster
  (16 divisions, one every two months) so Britain can fight back in Burma; Japan holds out a
  little longer on its own before the Soviet attack.

## 1.10.0: The Pacific war (2026-12-01)

The fourth part of Stage M. In Story mode the war with Japan is now fought on the map, from
Indochina in 1940 to Japan's surrender in 1945.

- **The road to Pearl Harbor.** Japanese troops enter northern Indochina in September 1940 and
  the south in July 1941, by agreement with Vichy France. On 1 August 1941 America stops selling
  Japan oil and the British and Dutch follow (a decision, if you lead America). Britain, America
  and the Dutch reinforce Malaya, Burma, the Philippines and the East Indies.
- **Japan's oil clock.** Japan bought about four fifths of its oil from America. It now has an
  oil reserve, in months of its wartime needs: about 18 months at the embargo. After that only
  its own small wells and the oil fields of the East Indies it holds (wrecked at first, repaired
  month by month) refill the tanks, and American submarines sink the tankers on the way home.
  With the tanks empty its fleet stays in harbour and its army fights short of fuel. A Japanese
  player sees the reserve on the Production panel.
- **7 December 1941.** An AI Japan whose oil has been cut off strikes Pearl Harbor and goes to
  war with America, Britain and the Dutch on the same morning (a decision, if you lead Japan).
  The battleships in Hawaiian waters and the aircraft on Hawaii and Luzon are hit; the carriers
  are at sea. Japan's Southern Army leaves China, and its landings in Malaya, the Philippines,
  Borneo, Celebes, Sumatra, Java, Rabaul and New Guinea go in on their real timetable. Siam
  lets the Japanese through and declares war on Britain and America in January 1942. Germany
  and Italy declare war on America four days after the attack, whenever it comes.
- **The Dutch fight on.** The Netherlands surrendered in 1940, but its government in exile kept
  the East Indies in the war. A country beaten at home that still holds colonies now fights on
  from them, without an economy of its own, and gives up only when it loses the last of them.
- **The road back.** Australian troops go to Papua, and the American and Australian landings
  follow on their real dates: Guadalcanal, the Gilberts, the Marshalls, Saipan and Guam, Peleliu,
  Leyte, Luzon, Iwo Jima and Okinawa, Lae and Borneo, and the British return to Rangoon. At war
  with Japan, America's new carriers, battleships and submarines join a Pacific Fleet on the
  west coast. An AI Japan garrisons its island perimeter. A cut-off island garrison lives on its
  stores (30% supply) instead of starving at once. The Indian Army grows during the war.
- **The end.** Three months after Germany's surrender (and not before May 1945, as promised at
  Yalta) the Soviet Union renounces its neutrality pact and attacks Manchuria. Japan surrenders
  when its war is plainly lost: the Marianas, Luzon, Iwo Jima and Okinawa gone, its oil gone,
  Germany beaten and the Soviet Union in the war. Its conquests go back to their owners, and
  Siam makes peace and returns what it took. Neither side makes a separate peace before that.
  The atomic bombs are not something a player can order.
- **Aircraft carriers** are a fourth kind of ship. One counts 12 in a fight for a sea zone, and
  a carrier fleet on patrol also strikes the zones around it with half its power. Japan starts
  with four, America with four. Europe's few carriers are still counted as capital ships.
- **Aid to China** goes no faster than the roads can carry it: the Burma Road until Burma falls,
  then the Hump airlift from India, small at first and growing through the war. What cannot get
  through waits in America. China now gets about a tenth as much as Britain instead of nearly as
  much.
- Japan's army goes only where it really went in the south (Malaya, Burma, the Philippines, the
  East Indies and New Guinea, and from March 1944 Assam), unless you lead it. Small countries of
  Europe and the Middle East are no longer drawn into Japan's war by their pacts with Britain, and
  the Soviet Union keeps its neutrality pact with Japan until 1945.
- Saves from 1.9 load: their fleets and factories get carriers (none), and their Pacific war
  stays as in 1.9 (Pearl Harbor in the news only). Start a new Story game for the Pacific war.
- Balance report: docs/balance-stage-m4.md. In AI-only runs Japan takes the East Indies in early
  1942 and surrenders in the spring of 1945; the war in Europe plays as in 1.9.

## 1.9.0: America and the Atlantic (2026-11-24)

The third part of Stage M. In Story mode the United States and the British Dominions (Canada,
Australia, New Zealand and South Africa) now play their part, and Lend-Lease is shipped across
the ocean for real instead of appearing from off the map.

- **America is a great power you can lead.** It starts with the largest economy on Earth, a
  tiny army and a people who want to stay out. Until Pearl Harbor its war support is held down
  ("most Americans want to stay out of other people's wars"), and under the Neutrality Acts it
  may not declare war or promise to defend anyone until war support reaches 60.
- **The road to war, on the real dates.** Cash and Carry (November 1939: Britain and France buy
  American arms for cash), Destroyers for Bases (September 1940: three escort flotillas join
  Britain's convoys), the first peacetime draft, and the Lend-Lease Act (March 1941). An AI
  America does what was really done; if you lead America, each one is a decision. From
  September 1941 U-boats that sink American cargo give America a cause for war. Pearl Harbor
  (7 December 1941) is not fought on the map yet, but it unites the country, and four days
  later Germany and Italy declare war on America, which joins the Allies. A German player is
  asked whether to declare.
- **Lend-Lease is shipped for real.** America sets aside a share of what its arms factories
  make (up to half, on the Production screen) and once a month the convoys sail: to Britain
  across the North Atlantic, to the Soviet Union across the Pacific to Vladivostok, through Iran
  and by the Arctic convoys to Murmansk, and to China over the Burma Road (or the Hump, by air,
  if Burma is lost). Each country gets the equipment it asks for. Raiders at war with the
  country a convoy sails for sink their share on the way, by the same rule as a country's own
  trade. Under Cash and Carry Britain and France pay for what they receive. The Production
  panel shows last month's convoys and what was sunk, for America and for everyone who receives.
- **American troops in Europe.** Operation Torch (8 November 1942): American divisions land in
  Morocco and Algeria, the French there change sides, Germany rushes troops into Tunisia and
  occupies the rest of France (Case Anton), and the French fleet scuttles itself at Toulon. Then
  American landings in Sicily, at Salerno, in Normandy beside the British and in Provence, and
  an army in Britain from January 1942 (Operation Bolero). Britain's own landings are a little
  smaller to make room. America and the Dominions send divisions abroad only for these planned
  operations, and they make no separate peace with Germany or Italy.
- **The Dominions** go to war beside Britain against every country it fights in Europe, in one
  line of news, and make peace when it does. Canada sends a corps to Britain and lands in
  Normandy; Australia, New Zealand and South Africa send divisions to Egypt (the Australians and
  South Africans go home in 1943, as they did). Their call-ups stay small, as volunteers for
  service abroad.
- **Balance.** In 16 AI-only wars from 1939 and 8 from 1936 Germany surrenders later than in 1.8:
  a median of about August 1944 from 1939 (1.8: late June) and November 1944 from 1936 (1.8: July),
  a little closer to the real May 1945. Moscow falls in 1 of the 24 wars (the Soviet Union
  surrenders in March 1942 in that one); in 1.8 it fell in none. Known gaps: Germany's U-boats are
  worn down by the end of 1940, so few convoys are sunk after that, and China gets more
  Lend-Lease than it really did (docs/balance-stage-m3.md).
- **New:** 5 history cards (Cash and Carry, Destroyers for Bases, the Arctic convoys, Operation
  Torch, the Battle of the Atlantic), 3 codex terms (Cash and Carry, Neutrality Acts, Dominion),
  two American national plans (the Two-Ocean Navy Act and the Victory Program), and chapter
  objectives for America.
- **Speed.** About a third more work in the war years: 1943 takes about 30 ms a game day on the
  cloud machine, inside the 60 ms the fastest speed allows. The speed tests (tests/speed/) now run
  on their own after the other tests, so the others no longer slow them down on GitHub.
- **Saves.** The save format is unchanged (version 15). Story games saved before 1.9 keep
  America and the Dominions out of their war, with the Lend-Lease of 1.8; start a new game for
  the war in the Atlantic.

## 1.8.0: The war in China (2026-11-23)

The second part of Stage M. In Story mode Japan, China, the Chinese Communists, Manchukuo and
Mongolia now play their part from 1936, and the Soviet Far East army stands on the map.

- **East Asia joins Story mode.** Japan and Manchukuo are allies, and so are the Soviet Union
  and Mongolia. Japan's Kwantung Army starts in Manchukuo and keeps watch on the Soviet and
  Mongolian borders (up to 18 divisions) for the whole war. The United States and the rest of
  the world still sit out the war.
- **The real timetable.** The Xi'an Incident (December 1936) makes China's Nationalists and
  Communists allies. Japan goes to war after the Marco Polo Bridge (7 July 1937), lands at
  Shanghai in August 1937 and near Canton in October 1938, and signs a neutrality pact with
  the Soviet Union in April 1941. An AI Japan takes the provinces it really took, in the order
  it took them (the north China plain and the lower Yangtze in 1937, Wuhan and Canton in 1938,
  a push south in 1944), and does not march into the empty west. A player Japan goes where it
  likes.
- **China fights on.** Its divisions hit at 40% and hold at 75% of a European division's
  strength, and it gets Soviet arms from late 1937 until June 1941 and American Lend-Lease from
  May 1941. In Story mode it gives up only when Japan holds 90% of its victory points, the
  Communists fight on as long as it does, and Chiang Kai-shek's government does not fall. In
  the bot runs Japan holds Peking, Shanghai, Nanjing and Wuhan by 1939 or early 1940 and
  China never surrenders.
- **Border incidents.** Lake Khasan (July 1938) and Khalkhin Gol (May to September 1939) are
  fought as undeclared wars over one border province each: no calls to allies, no world
  crisis, no home front at war, and a ceasefire on the real date.
- **China pays with the printing press.** China's government lived on customs duties and
  the salt tax, collected in the ports, and on the banks of Shanghai. As Japan takes the
  ports it loses up to 70% of its taxes and 90% of its bond buyers (from July 1941 the grain
  tax wins back a little), so it prints money: prices about double by 1940 and rise 35 to 90
  times by 1945, the worst inflation in the game. Chinese divisions cost less to keep: poorly
  armed, paid a pittance and fed from the land.
- **The Soviet Far East army is on the map**, on the border with Manchukuo and in Mongolia,
  instead of off it. It fights Lake Khasan and Khalkhin Gol, and the Siberian divisions still
  come west in the autumn of 1941.
- **Europe plays as before.** Battles, fleets and air wings beyond Europe roll their own dice,
  so the war in China does not change the luck of the war in Europe, and a European country
  fights a war in Asia only with the divisions it has there. In 16 AI-only wars Moscow never
  falls and the Soviet Union never surrenders, as in 1.6, and Poland, France, Yugoslavia,
  Greece and Italy fall within the same weeks; Germany's surrender moves by a few months either
  way (docs/balance-stage-m2.md).
- **11 new history cards**: the Xi'an Incident, the Marco Polo Bridge, Shanghai, the Nanjing
  Massacre, the Yellow River flood, Lake Khasan, Wuhan and Canton, Khalkhin Gol, China's
  inflation and the Soviet-Japanese neutrality pact. The Nanjing and Yellow River cards say
  honestly what happened and where the numbers are disputed. **4 new codex terms**: border
  incident, customs revenue, United Front, Kwantung Army.
- **Speed.** With about 200 more divisions to command, the war years run about a third
  slower: the busiest, 1943, takes about 35 ms a game day on the cloud machine, inside the
  60 ms the fastest speed allows.
- **Saves.** The save format is unchanged (version 15). Story games saved in 1.7 keep East
  Asia out of their war, as it was when they were saved; start a new game for the war in
  China.

## 1.7.0: The world map (2026-11-23)

The first part of Stage M. The map now covers the whole world, and the rest of the world is in
place for Japan, America and China to join the war in the next versions.

- **The whole world.** About 600 provinces (the 280 of Europe, North Africa and the Near East
  keep their numbers; 327 new ones follow) and 71 countries as they stood on 1 January 1936:
  the United States, Japan with Korea, Formosa and its Pacific islands, Nationalist China,
  Manchukuo, the Chinese Communists at Yenan, Mongolia, the British Dominions, Latin America,
  Iran, Siam and the rest, each with its 1936 army, factories and economy. Japan and the United
  States have their fleets and air forces. The colonies of the European powers (British India,
  French Indochina, the Dutch East Indies, the African colonies) and Soviet Siberia are on the
  map too.
- **A map that wraps around.** The world is drawn on the Miller projection, the one many
  school atlases use. Scroll right past Japan and you reach California. Europe looks as it did
  up close; zoom out to see the whole world, with only the biggest countries named.
- **The oceans.** 39 new sea zones beside the 17 around Europe, 56 in all. Fleets still take
  2 days from one European zone to the next; on the oceans a crossing takes the distance at
  about 450 km a day, so San Diego to Hawaii is 7 days and the Red Sea to India 6. Suez links
  the Mediterranean to the Red Sea.
- **Story mode plays the war in Europe as before.** The countries beyond Europe sit out the
  war for now: they do not run their economies or their diplomacy, and nobody can declare war
  on them. The colonies and the Asian lands of the European countries hold none of their
  owners' industry or people yet, and stay with their owner if it surrenders (the Dutch East
  Indies stay Dutch after May 1940). In a war between countries of the old map, the AI keeps
  its armies, air forces and transports on the old map, the colonies and Siberia are supplied
  on their own (a depot in Batavia cannot feed Amsterdam, and Siberia cannot feed Moscow), and
  Soviet divisions sent to the Far East still leave the map as before. Crossings between two
  ports of the old map keep to the European seas (no convoys round Africa yet). In
  **Free-for-all** every country
  plays: Japan can attack China, or anyone else.
- **Old saves.** Games saved before 1.7 load as Europe-only games: the rest of the world is
  added, and stays out of their war for good. Saves are now version 15.
- **Faster.** Route finding uses a priority queue, supply lines are worked out without
  repeated searches, and the bonuses from research and plans are kept instead of added up again
  hundreds of times a day. On a map more than twice the size, a whole game takes about 4%
  longer than in 1.6, and the busiest days (the summer of 1941) take the same time as before,
  about 30 ms on the cloud machines. A new test fails if they get 50% slower.
- **Balance** (docs/balance-stage-m1.md): all 16 whole wars of the balance sweep (8 from 1936,
  8 from 1939) end exactly as in 1.6, every date the same, and one test game matches 1.6 day for
  day from 1936 to 1942. The open gap from 1.6 stays: Germany falls about 8 months early.

## 1.6.0: The war lasts longer (2026-11-22)

A balance pass. Led by the AI, Germany used to fall between July 1943 and April 1944, usually
in November 1943, a year and a half too early. Now it falls between November 1943 and April
1945, usually in the late summer of 1944, and Greece falls between May and November 1941 (really
April). These are the reasons, and the fixes:

- **Factories spread out.** New factories, built or given by a plan, go to the home provinces
  with the least industry for their size, away from the borders. Before, nearly all of them went
  to the capital: by 1943 Berlin had 106 of Germany's 132 military factories, so one battle for
  Berlin decided the war.
- **Refits before new divisions.** Once an AI army is worn down (average strength under 85%), it
  keeps men back to refill its divisions before it raises new ones. Before, Germany put every
  recruit into new divisions and went from 320 divisions at 97% strength in 1941 to 380 at 40%
  in 1943. A country fighting on its own soil still raises every division it can.
- **A real home reserve.** A big AI army facing a great power keeps a tenth of its divisions
  inside its own country, and a landing behind the lines is met first, with twice the enemy's
  numbers. In 1943 Germany used to have 2 of its 300 divisions at home, and a British landing in
  Jutland once walked into an empty Berlin. Britain also makes no landing in Denmark before
  Normandy now, as it makes none on Germany's own coast.
- **Total war.** In February 1943, after Stalingrad, an AI Germany at war with the Soviet Union
  calls up a million more men, as Goebbels' "total war" speech announced.
- **Operation Achse.** When Italy changes sides, Germany now occupies northern and central Italy
  and disarms the Italian divisions there, as it did in September 1943; only the south, where
  the Allies have landed, stays Italian. Italy then keeps a small army of at most 8 divisions
  (the real Co-Belligerent Army). Before, the whole Italian army changed sides, grew by another
  100 divisions within months and marched into an empty Austria, and Germany fell within weeks.
- **Greece gives up** once the Axis holds Epirus and Salonika: the army in the north is cut off
  and the King and the government leave for Crete and Egypt, as in April 1941. Before, the Greek
  army held the one pass into Attica for ever.
- **The Soviet Union fights on longer.** In Story mode it now gives up only when the enemy holds
  85% of its victory points (it was 75%). Moscow can still fall, but that alone no longer ends
  the war in the east.
- **Balance** (docs/balance-stage-l.md, docs/balance-stage-l-poland.md, and 16 whole wars
  compared with 1.5): Germany falls in 15 of 16 runs, the middle one on 31 August 1944 (1.5:
  25 November 1943), two of them in the spring of 1945; Greece falls in 16 of 16 (1.5: 5 of 20);
  the Soviet Union never surrenders; Moscow fell in none of the 16 (1.5: one in 20). Led by the
  AI, Poland now holds out as long as a player who gives no orders. Still open: Germany usually
  falls about eight months too early; in one run (Italy never changed sides) it was still
  fighting in August 1945; and in one balance run Barbarossa went very deep and the Soviet
  economy sank into runaway inflation, though the Soviet Union fought on.
- New tools for balance work: `node scripts/sweep.mjs` plays many whole wars side by side and
  prints when each country fell (scripts/track.ts plays one).

## 1.5.0: A finer map and deep attacks (2026-11-19)

The map has 280 provinces instead of 183, and an attack no longer has to stop at every
province border.

- **A finer map.** The biggest provinces near the main fronts are split: the Soviet Union
  (from Leningrad to the Caucasus), Poland, Germany, the Low Countries, France, Italy, North
  Africa, the Balkans, the Near East, Scandinavia, Spain and Turkey. 97 new provinces in all,
  each with a real place name (Alsace, Masuria, Champagne, Cassino, Ploiești, Kharkov, Rostov
  and so on). The cities and their victory points stay as they were, so a country gives up for
  the same reasons as before. Leningrad is now a province of its own.
- **Rivers worked out from real river courses.** The great rivers (the Rhine, the Meuse, the
  Seine, the Loire, the Elbe, the Oder, the Vistula and its tributaries round Warsaw, the Bug,
  the Neman, the Dvina, the Dniester, the Danube, the Dnieper, the Don, the Volga and more) now
  follow the map data instead of a hand-made list.
- **Right-click attacks at once.** With divisions or an army selected, right-clicking an enemy
  province sends them in straight away. With nothing selected, or holding Shift, the attack
  menu opens as before.
- **Deep attacks.** Divisions sent further than the next province do not wait for it to fall.
  Once the fight there is going well, the ones not needed push on into the next province, tanks
  first, while the rest finish the fight behind them. Enough always stay behind to keep hitting
  at least as hard as the defenders left there. So one attack bites into several provinces at
  once, with a front band in each, and a province is still yours only when its band reaches the
  far side. Supply follows them through the province they pushed through. If the fight behind
  them is lost, they come back to where they set out. An army on a Push order does this by
  itself, one province beyond the one it attacks. The arrows on the map show the way they went.
- **The phoney war.** In Story mode an AI France and Britain now wait behind their border from
  September 1939 until Germany attacks in the West, as the real ones did, and an AI Germany
  keeps only a screen in the West while it beats Poland. On the finer map France could
  otherwise reach Berlin in October 1939. The British AI also makes no landing on Germany's own
  coast before Normandy.
- **A new codex entry**, Deep attack, and the lessons say how right-click works now.
- Saves are now version 14; games saved by 1.1 to 1.4 still load (each new province is held
  by whoever held the province it was cut from).
- **Balance** (docs/balance-stage-k4.md and docs/balance-stage-k4-poland.md): led by the AI,
  Poland falls on 29 September to 12 October 1939 and France in July to September 1940;
  Moscow no longer falls (it did once in three runs), and Barbarossa goes deeper. Still
  open: Greece holds out in Athens, and Germany falls in late 1943 or early 1944, too early.

## 1.4.1: Poland holds out (2026-11-19)

In the September 1939 start Poland gave up on 20 or 21 September, the day Warsaw fell, with its
whole army still in the field. Warsaw is half of Poland's victory points, and on this map its
province touches Germany on four sides, so one battle decided the war. In 1939 Warsaw held a
three-week siege and the last Polish troops fought on until 6 October.

- **Fortress Warsaw.** Warsaw is the first fortress city: attackers hit 30% less hard there,
  as if attacking up into hills, whoever holds it. Its sidebar and the battle outlook say so,
  and the codex has a new entry, Fortress city.
- **Three more rivers** guard Warsaw: the Narew (from East Prussia), the Warta (from Silesia)
  and the Bzura (from Poznań).
- **Fighting on after the capital falls.** A country used to give up at 40% of its victory
  points once its capital had fallen. Now it is 40%, or the capital and 10% more if that is
  higher (never above the usual 60%). That changes little for most countries: France now goes
  at 44% instead of 40%, and a small country whose capital is most of it still gives up with
  it. Poland now fights on from Kraków and Lwów after Warsaw.
- **Result** (docs/balance-1.4.1-poland.md, six seeds each): led by the AI, Poland now
  surrenders on 26 to 27 September (was 20 to 21). A player who just sits tight lasts to
  1 October (was 20 to 21 September), and one who holds Warsaw and Kraków in strength lasts
  to 8 or 9 October (was 26 September), longer than the real Poland.

## 1.4.0: Land, sea and air together (2026-11-19)

Right-click a province that is not yours and the new attack menu shows every way to hit it,
each with a short preview of how it would go.

- **The attack menu.** Attack by land, push with an army, land from the sea, drop
  paratroopers, support from the air, win the sky, bomb the factories, scout, shell the coast,
  guard the sea, or a **joint attack** that does all of it at once. Each option says who would
  do it and how it would probably go: how many days, the losses on each side, the sky. Options
  you cannot use stay in the menu, greyed, with the reason. Arrow keys and Enter work in it,
  Escape closes it, and a province's sidebar has a Ways to attack button too. On your own land
  right-click still sends the selected divisions or army there.
- **Aimed air wings.** Bombers and fighters can be aimed at one province: there they count 1.5
  times, and nowhere else. Bombers aimed at a battle add about 3 damage a day each (less with
  enemy fighters about). Dashed lines on the map show where your wings are aimed; an air base's
  sidebar lists the aims and spreads the wings out again.
- **Scout planes.** A wing on the new Scouting mission shows every division in its target
  province and the ones next to it.
- **Ships shell the coast.** A fleet on patrol can shell a coastal province: 3 damage a day
  per capital ship and 0.5 per escort, up to 20 a side. Defenders under bombs or shells cannot
  dig in.
- **Paratroopers.** A new division type, after the new Airborne forces research (Infantry).
  They jump up to 400 km, three days after the order: onto an empty enemy province, which they
  take at once, or into a battle, joining the attack from behind at 70% strength. Cut off once
  down, they are captured if they break.
- **Joint attacks.** The divisions go in once the wings can fly and the fleets are in place, at
  most 10 days later; for a landing, they get ready at once and wait until the sea off the beach
  is yours. A badge on the map marks each one that is waiting.
- **The AI** aims its ground-support bombers at its main attack, shells the coast its divisions
  are attacking, and Germany, the Soviet Union, Italy and Britain train a few paratroopers and
  drop them behind the front.
- **A new lesson**, The attack menu (11 lessons now), and 7 new codex entries.
- Saves are now version 13; games saved by 1.1, 1.2 and 1.3 still load.

- **Balance** (docs/balance-stage-k3.md, 6 AI-only runs of history): Moscow now falls in 1 of 3
  runs from 1936 (was 2 of 3); Greece falls again in 2 of 3 (was never), in June and August
  1941. Germany still surrenders too early, between August 1943 and September 1944, about the
  same as in 1.3: that needs work on the war economy and the army AI, not the new air and sea rules.

## 1.3.0: Armies that hold and push (2026-11-18)

Until now every division was moved by hand. Now you can group divisions into armies and give
each army one order; it moves its own divisions from then on.

- **Forming an army.** Hold Shift and drag a box around divisions on the map, then press A (or
  click Form a new army). The army gets a name ("1st Army"), a flag on the map in its own colour
  and a number key from 1 to 9. Press the key to select it, and again to look at it.
- **Orders.** Drag the army's flag onto the map, or use the buttons in its sidebar:
  - **Hold** a border: the army spreads along the whole border with that country, more
    divisions where more enemies stand, and keeps the line filled.
  - **Push** toward a target, at a pace: careful, steady or all-out (the odds it waits for
    before each attack: 1.6, 1.3 or 1 to 1). It attacks on its own, with the same front code
    as the computer's generals, goes round a target that is too strong, and holds the ground
    around the target once it is taken. The map shows each push as a thick arrow.
  - **Fall back** to a province: no more attacks, and the divisions dig in twice as fast.
  - **Reserve** at a province: it waits behind the front and goes to help when the enemy breaks
    in within two provinces, or counter-attacks a province just lost.
- **Moving troops between fronts.** Drag a flag to another front, add selected divisions to an
  army or take them out, and let one army take every new division you raise.
- **Pincers.** Two armies pushing at the same place from different sides are labelled on the
  map with the number of enemy divisions they would cut off; the sidebar and the news warn when
  the jaws are closing.
- **Commanders.** 24 real generals, four or five for each playable country, each with one
  trait: bold (attack +10%), careful (defence +10%) or good at supply (organisation back 25%
  faster). Every one has a codex entry, which says plainly where a general took part in or was
  convicted of crimes.
- **Keys.** 1 to 9 now select armies, so the game speed moved to Shift + 1 to 5. A forms an
  army (or lists your armies).
- **Barbarossa and the early landings** (from 1.2's known gaps). A province now feeds
  5 + 4 x infrastructure divisions instead of 4 + 3 x, so a big army fits on its front; an army
  caught by surprise or in shock gives way much faster (the front moves up to 15 points a day);
  the AI attacks such an enemy at 0.75 of its usual margin and stops shuffling divisions
  sideways along the front. Britain no longer lands in northern France on its own years before
  the planned landing.
- **Lesson and codex.** A new lesson, Armies (now 10 lessons), and 33 new codex terms: army,
  army order, hold, push, pace, fall back, reserve, pincer, commander, and the 24 commanders.
- **Balance.** See docs/balance-stage-k2.md: Barbarossa now takes 2 to 7 of 28 Soviet provinces by
  January 1942 (1.2: 1 to 3), Britain lands in northern France only in June 1944 or not at all,
  and Germany falls in all 6 runs (October 1943 to December 1944). Italy changes sides in 5 of 6
  runs. Greece no longer falls and Moscow falls in 2 of 3 runs from 1936, both to fix later.
- **Tests.** 257 tests (18 new) for forming armies, every order, pushes, pincers, commanders,
  1.2 saves and armies in lockstep. Saves are version 12; saves from 1.1 and 1.2 still load.

## 1.2.0: A front line that moves (2026-11-18)

Until now a battle was all or nothing: the province stayed the same colour until it suddenly
changed hands. Now every battle has a front line that creeps across the province, and rivers,
mud and snow slow it down.

- **A moving front line.** Each battle has a line from 0 to 100. Every day it moves by
  10 x (A - D) / (A + D) points, where A and D are the attack and defence that day, so a much
  stronger attacker moves it about 10 points a day and an even fight barely moves it. When the
  defenders break, the line jumps forward (further for tanks on open ground). At 100 the province
  changes hands. Marching into empty land is drawn the same way.
- **On the map** the line is a band in the attacker's colour creeping in from the border, with a
  bright edge. The battle sidebar has a bar showing how far the line has come and how fast it
  moves each day.
- **Rivers.** The Rhine, Meuse, Elbe, Vistula, Bug, Danube, Dnieper, Don and others, and the Suez
  Canal, are drawn in blue. Attacking across one hits 15% less hard, and the line moves at half
  pace until a bridgehead 20 points deep is won.
- **Seasons.** Mud in the autumn rains and the spring thaw in the east halves marching and the
  front's pace; snow in the winter slows both by a quarter; desert provinces in summer double the wear
  at the front and halve how fast organisation comes back. Hover over a province to see its ground.
- **Trapped pockets.** Divisions cut off from supply get a red ring on the map with how many are
  inside, and the news warns you so you can break out or open a way to them.
- **War replay.** The front is written down once a week and played back in about a minute: press
  V, or open it from the end-of-war report or the defeat screen.
- **Battle sounds.** A low rumble of guns that grows with the number of battles in view. It can
  be turned off in Settings.
- **The AI keeps pushing** battles it is winning instead of calling them off too early.
- **Lessons and codex.** The battle lesson now shows the front line bar and the Rhine crossing;
  8 new codex terms (front line, river crossing, bridgehead, mud, snow, desert heat, pocket, war
  replay).
- **Balance.** See docs/balance-stage-k1.md: in six AI-only runs France falls in July to
  September 1940 and Germany is defeated in 5 of 6 runs (October 1943 to May 1944). Greece now
  falls in 2 of 3 runs from 1936. Still to do: Barbarossa stops near the border, which the army
  orders in the next stage should fix.
- **Tests.** 239 tests (13 new) for the front line, rivers, seasons, pockets, the replay and old
  saves. The lockstep test still passes.
- **Saves.** 1.1 saves still load (save version 11). Version 1.2.0.

## 1.1.0: A war economy that can pay for a long war (2026-11-18)

Until now the economy could not pay for the real war: left to the AI, Soviet prices rose
24,000 times over, its government fell again and again, and Germany grew to more than 400
divisions and never surrendered. This version gives every country the tools real governments
used, and the costs they paid.

- **A war of attrition.** A division next to the enemy that is not in a battle loses a little
  strength every day (sickness, shelling, patrols), twice as much for an invader in a Russian
  or Scandinavian winter. Over a long war this wear, not the big battles, is most of the cost.
- **The wounded come back.** 40% of the strength a division loses returns to the manpower
  pool over the following months.
- **A gradual call-up.** Widening the conscription law brings 40% of the new men at once (the
  reservists); the rest report over the next months, a sixth a month. The Production panel
  shows how many are still to come. Each year young men come of age (6% of the law's total).
- **Divisions take 25,000 men**: the division and its share of the supply troops, staffs and
  depots behind it, as in the real armies. An air wing takes 20,000 (crews, mechanics,
  airfields, flak). People in annexed land count at half for manpower.
- **Soldiers cost what a worker earns.** Army upkeep is scaled by output per head, so a
  Soviet or Italian division costs less to keep than a British one (Soviet 65%, British 109%).
- **Forced saving.** At war with rationing on, people cannot spend their wages, so about 12%
  of output goes into savings and war bonds, on top of what lenders buy. It fades once
  inflation passes 30%. New codex term.
- **Financial repression.** At war with rationing on, the interest rate on new bonds is capped
  at 4%, so when prices rise faster the real rate r = i - pi is negative and inflation shrinks
  the debt, as Britain did. New codex term.
- **Compulsory loans.** A communist government at war orders its people to buy state loans out
  of their wages, so lenders' confidence never falls below 60%.
- **A more careful AI finance minister.** It stops forming new divisions as inflation climbs
  from 15% to 50%, fights a total war only after losing real ground, rations in any war against
  a great power, fills all its builders with construction, widens conscription ahead of need in
  a serious war, and calls up its reserves at peace once the great powers are at war with each
  other (armed neutrality, as Belgium, the Netherlands, Switzerland, Sweden and Norway did).
- **History runs closer to the real war.** See docs/balance-stage-j.md: in six AI-only runs
  (three from 1936, three from September 1939), Soviet prices end the war at 1.5 to 1.8 times
  their 1936 level and its government never falls, Germany peaks at 350 to 365 divisions,
  France falls in the summer of 1940, Norway holds out for two months, Italy changes sides in
  the autumn of 1943, and Germany is defeated in 1944 (in one run it holds out to May 1945). Still to do: Barbarossa stops close to
  the border, because the army AI cannot yet push deep; that is army work, not economy.
- **Tests.** 226 tests (8 new): pay levels, the call-up, forced saving, the wartime rate cap,
  compulsory loans, wear and tear at the front, and a 1936 story run in which the Soviet
  economy holds and the German army stays near its real size. The lockstep test still passes.
- **Saves.** 1.0 saves still load. Version 1.1.0.

## 1.0.0: The finished Mac app (2026-11-18)

The first full version of Black Swan: lead Britain, France, Germany, Italy, the Soviet Union or
Poland (or any of 31 countries in Free-for-all) from 1936 or September 1939, with armies, a navy
and air force, factories, money, research, diplomacy and 53 history cards, plus nine lessons
that teach it all. What this version adds:

- **The app updates itself.** A few seconds after it opens, Black Swan asks GitHub whether
  there is a newer version. If there is, the title screen shows what is new, with Update and
  restart, or Later. Nothing is installed until you press the button; your game is saved
  first, and after the restart the app says what changed. Settings has Check now, and a switch
  for the check at start. In the Black Swan menu: Check for Updates.
- **Safe updates.** Every update is signed with a private key that only the project's GitHub
  holds, and the app refuses any download whose signature does not match. Updates come only
  from this project's GitHub releases.
- **GitHub builds the app.** When a new version number reaches main, GitHub builds Black Swan
  on one of its Macs, for Apple Silicon and Intel Macs, and publishes it as a release with a
  .dmg to install by hand and the file the app reads to find updates. Every pull request is
  now also checked by GitHub: the tests, the types, and the Mac app itself, which is built
  and opened to see that it starts.
- **Settings** (on the title screen, on the rail in a game, or ⌘ , in the app): sound on or
  off and its volume, pause when attacked, pause for history cards, advisor tips (and showing
  them all again), the size of text and buttons (four sizes, Mac app), reduce motion, updates,
  where your saves are, and the version. The clock settings are now remembered.
- **Saves are files.** In the Mac app each save slot is a file in
  ~/Library/Application Support/app.blackswan.game/saves, so saves survive updates, are shared
  by the installed app and `npm run app`, and can be copied to another Mac (Settings, Show in
  Finder). Saves from earlier versions are copied into files the first time the app opens. A
  save is written to a temporary file and then renamed, so a crash never leaves half a save.
- **A new icon**: a black swan on the glowing map table, on the water at dusk.
- **The Mac app feels like a Mac app.** The window remembers its size and place, the Black
  Swan menu has Settings and Check for Updates, About shows the version, and the app is
  signed for Apple Silicon (ad hoc), so macOS lets it open after one approval.
- **Polish.** No more mentions of unfinished stages in the game: the trade note on the
  Economy panel, the note on enemy division counts and the codex entry on the fall of a
  government now describe the finished game. The title screen has a new line about the game,
  a Settings button and the version. Keys has moved into Settings on the rail (key ? still
  opens it).
- **For later versions.** `npm run set-version -- 1.0.1` puts a new number in every file that
  holds one; add its section here, merge, and GitHub does the rest.
- **Tests.** 218 tests (19 new): the version agrees in every file, the changelog has notes
  for it, the updater only trusts our key and our releases, settings repair themselves,
  versions compare correctly, and save files are written, read back at once, copied from
  older saves, and kept safe in local storage if a file cannot be written. The lockstep test
  still passes.
- **Saves.** Stage I-2 saves still load. Version 1.0.0.

## War game, Stage I-2: Smarter army AI (2026-11-18)

- **Fronts.** The AI general now sees each enemy as a front and shares the army out by what
  each front needs and can feed: a guard on every border first, then enough to beat a small
  country, then the rest to the great wars, with a tenth of a big army kept at home. A war that
  is only planned gets its army in place beforehand (45 days, or 100 before attacking a great
  power), so Germany is ready on 22 June 1941 instead of arriving tired from France.
- **Front-wide offensives and encirclement.** A front that outnumbers the enemy by 1.2 to 1
  attacks along its whole length with less caution; one that is outnumbered 0.6 to 1 only
  defends. Attacks that would cut off enemy divisions come first and need less of an edge.
  Beaten defenders now leave 10% of their strength behind when they retreat, 20% when tanks
  chase them across open ground, so breakthroughs cost the loser more. Great cities in the line
  (the capital and any of 10 victory points or more) are held at full strength, and divisions
  no longer pile up in a province that cannot feed them.
- **The Red Army of 1941.** From the border war with Japan in 1938 the Soviet Union keeps a
  quarter of its infantry in the Far East, off the map (still paid for). In November and
  December 1941 two fifths of it come back to Moscow as the Siberian divisions. The Soviet army
  on the map in June 1941 is about 310 to 335 divisions instead of 420. Once invaded, a communist
  country raises every division it has the equipment and men for, whatever the budget, up to
  what its land can feed.
- **A second front without a player.** In Story mode an AI Britain carries out the real
  expeditions and landings on their dates (new file `src/sim/operations.ts`): help for Norway
  from April 1940 (called home when the battle for France goes wrong), help for Greece in 1941,
  Sicily from 10 July 1943, Salerno, Normandy from 6 June 1944 and Provence. Its fleets gather
  off the beach first. From November 1942 the Italian fleet stays in port, short of fuel, as it
  really did. Britain no longer sends divisions to the Soviet front.
- **History follows more closely.** Norway and Greece join Britain when they are invaded, and a
  small country fights on while a great ally has troops on its soil, so Norway now holds out
  for about two months instead of ten days. Germany's attack on Greece in April 1941 catches the
  Greek army facing Italy (60 days at x 0.6), so Greece can fall in the spring (it did in one
  of three test runs, on 1 June 1941). From July 1943 an
  AI Italy drops Mussolini once the Allies stand in Italy, signs an armistice 45 days later,
  joins the Allies, and Germany turns on it. No AI country makes a negotiated peace with Hitler
  or Mussolini, and the Soviet Union does not give up when Moscow falls. Annexed land counts a
  quarter in deciding when a country surrenders, so losing the Baltic states no longer breaks
  the Soviet Union.
- **Balance report.** `npm run balance` now plays history to 8 May 1945 three times and reports
  the landings and the eastern front year by year (docs/balance-stage-i2.md). Italy changed
  sides in September 1943 in two runs of three, Sicily was landed on in August 1943 in two and
  Normandy in July 1944 in one.
- **Still to fix.** After 1941 the eastern front settles: in two runs Germany holds a few Soviet
  provinces until 1945, and in one it takes Moscow and the Soviet Union gives up in 1943. The
  cause is mostly the war economy (Soviet inflation, a German army of over 400 divisions), not
  the generals, and Germany never surrenders by May 1945.
- **Tests.** 199 tests (13 new): sharing the army between fronts, the operations timetable,
  fighting to the end, Norway fighting on, the Soviet last stand, Italy changing sides, and the
  Far East army in the 1936 to 1941 bot playtest.
- **Saves.** Stage I-1 saves still load. App version 0.12.0.

## War game, Stage I-1: Learn to play, advisor tips and the codex (2026-11-17)

- **Learn to play.** A new button on the title screen (key L) opens nine short lessons, about
  36 minutes in all: the map table, time, moving divisions, battle, factories and production,
  money, research with plans and the home front, diplomacy, and the navy and air force. Each is
  a small prepared situation on the real map with you leading France. The battle lesson is the
  Saar offensive of September 1939, when France really did attack Germany while most of the
  German army was in Poland; the navy lesson starts the day after Italy declared war on France
  in June 1940.
- **A coach card leads each lesson.** It tells you one thing at a time, puts a glowing frame
  around the button to press and rings the province to click on the map, and moves on by
  itself once you have done it. Show me does a step for you. You can hide the card, leave a
  lesson at any time, and take the lessons in any order; the game remembers which you have
  finished. Lessons are never saved and never touch your autosave. Someone who has never played
  sees Learn to play as the first button on the title screen.
- **Advisor tips.** In a real game, the first time you open a panel (Production, the Economy,
  a fleet, a battle and 16 others) a short note says what it is for and which lesson covers
  it. Got it hides that tip; Turn tips off hides them all.
- **The codex.** 14 new terms (97 in all): victory points, infantry, armour, artillery, game
  speed, diplomatic mission, decision, peace terms, friendly government, fleet mission,
  submarine, ground support, the range of aircraft and lockstep. Terms are sorted into six
  groups with a button for each, plus one for the AP Macroeconomics terms. Click any underlined
  word anywhere in the game to open the codex at that term.
- **Groundwork for playing against friends later.** The engine now uses its own maths for
  logarithms, sines and cosines and writes dates itself, because browsers can differ in the
  last digit and two computers in a multiplayer game must agree exactly. A 14-digit fingerprint
  of the world (`worldHash`) will let two computers check each day that they are still in step.
  New tests play the same game twice and compare the fingerprint every day, check that a game
  saved and loaded half way ends exactly like one that never stopped, and check that nothing
  in the engine uses maths or clocks that differ between computers. Multiplayer itself is not
  built yet.
- **Tests.** 186 tests (16 new): every lesson is played from start to finish with Show me, and
  must finish without a decision, a history card or the end of the game getting in the way.
- **Saves.** Stage H saves still load. App version 0.11.0.

## War game, Stage H: Story mode, history cards and Free-for-all (2026-11-16)

- **Two starts for Story mode.** The full campaign from 1 January 1936, and a short scenario
  that starts on the morning of 1 September 1939 and runs to January 1942. The 1939 world is
  not scripted: the game plays 1936 to 1939 with the AI leading every country (a few seconds,
  with a progress bar) and then hands you a country, so its armies, debts and treaties are the
  ones the engine itself produced. It is the same world every time.
- **History cards.** 53 cards, from the Rhineland in March 1936 to the end of the war in Europe
  in May 1945. Each comes up on its real date, says what really happened and why it mattered,
  and adds a line on how your game compares ("Czechoslovakia has kept its border districts").
  Six are about how the war was paid for (the Matignon agreements, the German Four Year Plan,
  rationing, Keynes's "How to Pay for the War", Lend-Lease). The clock stops for a new card;
  you can switch that off.
- **The crimes of the time are told honestly and never played.** Cards cover Ethiopia,
  Guernica, the Great Terror, the November pogrom, occupied Poland, Katyn, Leningrad, Babi Yar,
  the Wannsee conference, the ghetto uprising, the Warsaw rising and Auschwitz. The game does
  not model any of it, and nothing you do causes or rewards it. Each of these cards says so.
- **Decisions on real dates.** France can answer the Rhineland by marching in (Germany backs
  down and its whole timetable slips by ten months). Germany decides whether to enter the
  Rhineland, whether to land in Norway, whether to give the order on 1 September 1939 and what
  to do with a beaten France. Five powers decide whether to send help to Spain. Britain is
  asked to guarantee Poland on 31 March 1939. Each choice says what really happened.
- **Events that were missing.** The Spanish Civil War is fought off the map and decided by
  who sends help. The two Vienna Awards and the Treaty of Craiova move land to Hungary and
  Bulgaria. Germany lands at Oslo by surprise and Norway falls. Italy invades Greece, and
  Britain guarantees Greece. A beaten France signs an armistice: Germany holds the north and
  the coast, and a neutral French government keeps the south and the colonies until Paris is
  freed.
- **Lend-Lease.** From March 1941 Britain, and from October 1941 the Soviet Union, receives
  American equipment every month while it is fighting Germany. The United States is not on
  the map.
- **Surprise, the purge and winter.** A great power attacked in breach of a non-aggression
  pact, and fighting nobody else, fights at 60% for 150 days. The Red Army fights at 85% in
  attack and 90% in defence from June 1937 to mid 1942, after its officers were shot. An army
  from outside attacks at 75% in the Soviet Union and the Nordic countries from December to
  February. France and Belgium fight at 65% for 120 days after Germany attacks through the
  Low Countries: their generals expected 1914 again. Before a planned attack on a great power
  the AI moves its army to that border. Germany renounces its 1934 pact with Poland on 28
  April 1939, as it did.
- **A common enemy.** A great power that is attacked becomes the ally of every great power
  already fighting the attacker (Britain and the Soviet Union in 1941). And a country keeping
  a promise is not expected to take on a second great power at once: in 1939 Britain may leave
  the Soviet Union alone at no cost.
- **Chapters.** Three chapters (the road to war, the storm breaks, world war), each with a few
  objectives for your country, checked on the chapter's last day.
- **The Chronicle** (key C, and a button on the rail): the current chapter and its objectives,
  past chapters, every history card filed so far, and anything weakening your army.
- **The end report** (key O at any time): your game beside the real history, row by row; the
  chapters; what the war cost you; battle losses by country; who holds what; and a timeline of
  every card. Story mode ends on 8 May 1945, or when the great powers are at peace again, or
  when you are beaten. You can keep playing afterwards.
- **How closely the AI keeps to history** is now a setting for the 1936 campaign: closely (the
  real dates) or loosely (each aim up to six weeks early or five months late).
- **Free-for-all is now its own game.** Every treaty is torn up and the timetable is gone. AI
  countries attack a neighbour when their odds are 1.8 to 1 or better (dictatorships far more
  often than democracies) and look for allies against a stronger hostile neighbour. Now and
  then a harvest, a strike wave, a laboratory breakthrough or a bank failure happens. After
  ten years the country with the most victory points wins. Key C shows the standings.
- 7 new codex entries: history card, chapter, armistice, Lend-Lease, surprise
  attack, winter, free-for-all.
- Engine: `story.ts`, `scenario.ts`, `chapters.ts`, `opportunist.ts` and `report.ts`, pure
  TypeScript; the cards are in `src/content/history.ts`. 170 unit tests (19 new).
  `npm run balance` now writes `docs/balance-stage-h.md`, with tables for Story mode and
  Free-for-all.
- Saves from Stage G no longer load (a save now holds the story's record).

Not in this stage, and known weak spots: the German-Soviet war moves a little now but still
settles into a stalemate, because the army AI has no front-wide offensives; with no player
there is still no second front in the west; France falls about two months late (late August
to early September 1940); Greece usually holds out against Italy and Germany and makes peace;
the Pacific war and the United States are off the map, so the cards for 1942 to 1945 describe
events the game can only partly reach; Italy never changes sides; the Mac build is untested
in this stage (the app is built from the same web code).

## War game, Stage G: the navy and the air force (2026-11-14)

- **Sea zones.** The sea around Europe is cut into 17 zones, from the Barents Sea to the
  Eastern Mediterranean. The new **Air and sea** map mode shows who holds each one, the fleets
  in it and the air wings at their bases.
- **Fleets.** Three kinds of ship: capital ships, escort flotillas and submarine flotillas.
  The navies of 1936 are in place at the start. You do not steer ships: give a fleet a sea
  zone and a mission (patrol, escort convoys, raid convoys, stay in port). Fleets can be split
  and joined.
- **Control of the sea.** The side with twice the other's strength in a zone controls it.
  Enemy fleets in the same zone fight every day; the weaker one is worn down and should leave.
- **Convoys and blockade.** Each country's imports cross a route from the ocean to its home
  waters. Raiders sink them, escorts protect them and hunt the submarines, and a zone the
  enemy controls outright loses 90%. What is sunk never arrives: steel and oil for the
  factories, goods for the shops. Britain depends on the sea entirely, Germany hardly at all.
- **Troops by sea.** Select divisions on a coast, press B and click another coast. A friendly
  shore takes a few days. An enemy shore is a landing: two weeks to prepare, control of the
  sea off the beach, a limit on how many divisions can land at once, and the troops fight at
  60% as they come ashore. Troops overseas need an open port for supply.
- **Air wings.** Fighters and bombers, about a hundred aircraft to a wing, based in a province.
  Fighters reach 400 km, bombers 800 km. Missions: air superiority, ground support, strategic
  bombing, naval strike, rest.
- **Control of the sky.** The side with 1.5 times the other's air strength over a battle hits
  15% harder, and the other side 15% less hard. The battle outlook and battle reports say so.
- **Strategic bombing** puts up to half of a province's factories out of action for a while
  and wears down support for the war.
- **Production.** Fighters, bombers and the three kinds of ship are built on production lines
  by the same military factories. Finished aircraft repair your wings or form a new one; a
  finished ship joins a fleet off your home coast.
- **Research.** Two new branches, navy and air, of four technologies each (24 in all): sonar,
  ocean-going submarines, naval radar, landing craft, monoplane fighters, fast medium bombers,
  radar early warning and long-range aircraft. Research is a third faster, so the land
  technologies arrive when they did before.
- **The Navy and air force panel** (key F, or the Forces button on the rail): every fleet and
  air base, the state of your trade by sea, and new wings. Click a sea zone, a fleet or an air
  base on the map to open it in the sidebar. The news line reports naval battles, landings,
  lost wings and how much of your imports are being sunk.
- **AI countries use all of it.** They patrol their home waters, escort their own trade, send
  submarines against the enemy's, move their wings up to the front, bomb, send an expedition
  to an ally across the sea (Britain to France in 1939) and land on weakly held enemy coasts.
- **Surrender.** A country whose capital has fallen now gives up at 40% of its victory points
  instead of 60%. France asked for an armistice eight days after Paris fell.
- A new German programme, **Armoured corps** (from 1938), so the German army of 1940 can still
  break the French one now that part of its industry builds aircraft and submarines.
- 9 new codex entries, among them sea zone, control of the sea, convoy, blockade, landing, air
  wing and strategic bombing.
- Engine: `sea.ts`, `navy.ts`, `air.ts`, `forces.ts` and `aiForces.ts`, pure TypeScript. 151
  unit tests (22 new). `npm run balance` now writes `docs/balance-stage-g.md`, with tables for
  the war at sea and in the air. `npm run build:sea` rebuilds the sea zones.
- Saves from Stage F no longer load (a save now holds fleets, air wings and bomb damage).

Not in this stage, and known weak spots: straits are not modelled, so a fleet can pass
Gibraltar, the Bosporus or the Danish straits whoever holds the shore; you can see every fleet
on the map but only your own and your allies' air bases, and aircraft do not yet scout for the
army; ships are not repaired, only replaced; a player's aircraft and ship lines start empty
and must be set by hand; France now falls in September or October 1940, three to four months
late; the German-Soviet war still settles into a stalemate (no front-wide offensives, no
winter); Norway, Greece, the Spanish Civil War, the Vienna Awards and Vichy France are not
modelled; history cards come in Stage H; the Mac app build is not tested in the cloud.

## War game, Stage F: diplomacy, AI countries and peace (2026-11-13)

- **Relations.** Every pair of countries has a relation from -100 to 100. It drifts 2 points a
  month towards a resting point made of their kinds of government, their history, their
  treaties, claims on each other's land and any diplomatic mission. The sidebar lists every
  reason in points.
- **Treaties.** Alliances (you fight each other's wars and may use each other's land and
  depots), guarantees (a one-way promise to defend a country) and non-aggression pacts. The
  real treaties of 1936 are in place at the start: Britain and France, France with Poland and
  Czechoslovakia, the guarantee of Belgium, the German-Polish and Soviet pacts.
- **World tension**, 0 to 100, in the top bar. Ultimatums, annexations and wars raise it; it
  falls half a point a month. Democracies can guarantee other countries only from tension 25
  and build a case for war only from 50. From 50 every AI country arms faster, and tension
  raises war support in countries still at peace.
- **A cause for war.** Story mode needs one: a claim, a case you have built (45 days for a
  dictatorship, 120 for a democracy), a refused ultimatum, or a promise to an ally. Free-for-all
  lets you attack anyone without one, at twice the cost in stability, more tension and worse
  relations with everyone.
- **Ultimatums.** A country with a claim can demand it without a war. The target gives in if
  nobody will fight for it and it is clearly outmatched (1.5 to 1). If a protector stands firm
  it refuses, and the demander must fight or back down. This is how Austria, Munich and
  Bessarabia work.
- **Decisions.** When an ally is attacked, a country you protect receives an ultimatum, an ally
  calls you into its war or an enemy offers peace, the clock stops and the question opens in
  the sidebar with what each answer costs. Breaking a promise costs stability and trust.
- **AI countries follow history.** Each has the real timetable of 1936 to 1941: the Rhineland,
  the Anschluss, Munich, Prague, Albania, the Pact of Steel, the German-Soviet pact, Poland,
  the Winter War, Denmark, the attack in the west, the Baltic states, Yugoslavia and the
  invasion of the Soviet Union. Each step has conditions (earlier steps done, good enough
  odds, no firm protector), so what you do changes it: stand firm at Munich as France and
  Germany must fight in 1938 or back down; lead Germany and do nothing and there is no war.
- **Containment.** Once a country has broken the peace three times, the major democracies
  guarantee the countries it still has claims on. This is why Britain guarantees Poland two
  weeks after Prague.
- **Peace.** Offer peace on the old borders or with each side keeping what it holds. The other
  side answers by the war score (land, armies, the home front, who else it is fighting), which
  the sidebar shows with every reason. Peace starts a truce of 180 days. AI countries offer
  peace themselves when a war is lost or their people will no longer carry it.
- **Surrender and what follows.** A country that loses 60% of its own land's victory points
  surrenders and is occupied (factories at 30%). The victor can leave it occupied, annex it or
  set up a friendly government, which returns it to the map as an ally. When a conqueror falls,
  the countries it took are restored. Land you take back from an enemy returns to the ally
  that owned it.
- **A government that falls changes its kind**: a democracy becomes authoritarian, an
  authoritarian state a democracy, and fascist or communist rule gives way to authoritarian.
- **The Diplomacy panel** (key D, or the rail button): tension, treaties, wars, causes for war,
  the countries that matter most to you and the news of the world. The Diplomacy map mode
  colours allies, protected countries, enemies and hostile neighbours. A gold dot on the rail
  marks a question waiting for your answer.
- 14 new codex entries and a fuller one for appeasement, among them world tension, guarantee, cause for war, ultimatum,
  appeasement, containment, war score and the butterfly effect.
- Engine: `diplomacy.ts` and `agenda.ts`, pure TypeScript. 129 unit tests (19 new), including
  bot playtests: the AI alone reaches 1 September 1939 on the real dates, and two games where
  a player changes history. `npm run balance` now writes `docs/balance-stage-f.md`, with a
  table of 21 real events against the dates they happen in three AI-only games.
- Saves from Stage E no longer load (a save now holds relations, treaties and who owns what).

Not in this stage, and known weak spots: Britain cannot reach the continent or Africa in
force until the navy exists (Stage G), so after France falls the war in the west goes quiet;
the German-Soviet war settles into a stalemate after the first months instead of swinging back
and forth; the campaign in France takes about six weeks longer than the real one; Norway,
Greece, the Spanish Civil War, the Vienna Awards and Vichy France are not modelled; history
cards for each event come in Stage H; the Mac app build is not tested in the cloud.

## War game, Stage E: research, the home front and national plans (2026-11-13)

- **Research** (key T, or the Research button on the rail). Sixteen technologies in four
  branches: infantry, armour and artillery, industry, and economy and society. The major powers
  have two research teams, everyone else one. Each technology has the year it really appeared,
  and a team working ahead of that year is slower: speed = 1 / (1 + 0.5 x years ahead). Click a
  technology to see what it gives, how long it will take and what really happened.
- **War support**, the second meter of the home front, next to stability. It starts low in the
  democracies (35) and higher in the dictatorships (55). Being attacked adds 30; starting a war
  adds nothing, and costs a democracy 10. Lost provinces, defeats, a long war, inflation and
  empty shops pull it down; victories and civil defence push it up.
- **What war support decides.** The wider conscription laws need it (30, 55 and 75, less under
  a dictatorship). In wartime people accept higher taxes before stability falls, up to 15
  points more. War bonds sell better in a war people believe in. Below 40, a war costs
  stability and divisions recover more slowly. Declaring a war your people do not want costs
  stability on the day.
- **Governments can fall.** Three months in a row with stability below 20 and the government
  is replaced: stability returns to 45, but the national plan is abandoned and war support
  drops by 10.
- **National plans** (key N). One long programme at a time, 60 to 180 days, each paid for
  monthly in the budget. Twelve are open to everyone (rearmament, industrial expansion, border
  fortifications, public works, tax reform and more). Each major power also has two real
  programmes of the 1930s, with a note on what really happened: shadow factories and the
  Ministry of Supply, the Maginot extension and the nationalised arms industry, the Four Year
  Plan and the Westwall, the autarky campaign and the Alpine Wall, the Third Five-Year Plan and
  universal military duty, the Central Industrial Region and the National Defence Fund.
- **The Home front panel** (key W, or click Stability or War support in the top bar): both
  meters, every reason behind them in points, what war support currently allows, and a chart.
- **Research and forts change battles.** The outlook lists each side's edge, and battle reports
  name better weapons or fortifications when they decided the result.
- **AI countries research and plan too.** Idle teams take the technology that is most due; the
  dictatorships put weapons first and the democracies industry. Each country carries out its
  own real programmes first.
- A gold dot on the rail marks an idle research team or a missing plan. News lines report
  finished research and plans, falling war support, a crisis and a fallen government.
- 9 new codex entries (research, national plan, war weariness, the home front, autarky and
  national income accounts among them, two marked as AP Macroeconomics), and fuller entries
  for stability and war support.
- Engine: `research.ts`, `plans.ts` and `mods.ts`, all pure TypeScript; the home front lives in
  `economy.ts` beside the stability meter from Stage D. 110 unit tests (26 new), including a
  bot playtest of four years of AI peace. `npm run balance` now writes
  `docs/balance-stage-e.md`, with a new table of what each major power researched and planned.
- Saves from Stage D no longer load (a save now holds research, plans and war support).

Not in this stage: the navy and air research branches (Stage G, with the ships and aircraft);
road building as a plan (the map has no roads to improve yet); a fallen government changing the
kind of government, and democracies needing a cause for war (both need diplomacy, Stage F);
history cards (Stage H).

## War game, Stage D: factories, manpower and paying for the war (2026-11-12)

- **An economy for every country.** Civilian and military factories stand in provinces (most in
  capitals and the industrial regions), so taking or losing land takes or loses industry. An
  occupier gets 30% of a province's factories and half its steel and oil.
- **The Economy panel** (key E, or click Treasury, Balance, Inflation or Stability in the top
  bar): the monthly budget line by line, a tax slider, a slider for how much of a shortfall to
  borrow and how much to print, rationing, and the reasons behind inflation, the interest rate
  and stability, biggest first, with charts of inflation and debt.
- **Three ways to pay, each with a price.** Taxes cost stability and slow the factories. Bonds
  pile up debt, and lenders ask for more interest as debt grows, as the war goes badly and as
  they come to expect inflation (i = r + expected inflation). Printed money costs nothing today
  and turns into inflation over the next few months. Bonds nobody will buy are printed anyway.
- **Inflation** follows the design document's formula, with expectations that are slow to fade.
  Over 10% a year stability falls, over 30% factories slow and bonds stop selling, over 100% is
  hyperinflation. Inflation also melts debt, which is the temptation.
- **The Production panel** (key P): three production lines (infantry, artillery, armour) that
  speed up the longer they run, new divisions raised from finished equipment and 15,000 men,
  a building queue for new factories, conscription laws, and steel and oil.
- **Guns or butter.** Civilian factories that build are not filling the shops. Take too many
  and shortages push prices up and stability down.
- **Losses now cost something.** Damaged divisions refill only from equipment in store and the
  manpower pool; the free trickle of Stage C is gone. War triples army upkeep.
- **AI countries run their economies** with a simple finance minister, at peace and at war. The
  dictatorships accept big deficits to rearm; the democracies do not. Left alone until 1940,
  Germany grows from 30 to about 120 divisions and France from 32 to about 70.
- Province details show factories and raw materials, with buttons to build there. News lines
  report new divisions, finished factories, inflation passing 10, 30 and 100%, and the day the
  printing starts.
- 19 new codex entries, 14 of them AP Macroeconomics terms (opportunity cost, real interest
  rate, quantity theory of money, crowding out, inflation tax and more), plus Mefo bills and
  Keynes's "How to Pay for the War".
- Engine: `economy.ts`, `aiEconomy.ts` and `testeconomy.ts`, all pure TypeScript. 84 unit tests
  (29 new), including bot playtests of four finance policies and of four years of AI peace.
  `npm run balance` now also runs 24 finance playtests and writes `docs/balance-stage-d.md`.
- Saves from Stage C no longer load (a save now holds every country's economy).

Not in this stage: roads, forts, airfields and ports in the building queue; trade deals and
blockade (imports always arrive until the navy exists in Stage G); war support and what else
moves stability (Stage E); history cards for the economics (Stage H).

## War game, Stage C: the Map table screen, the first playable version (2026-11-12)

- **The Map table.** The map now fills the window in the "glowing map table" look: glowing
  coasts and borders, country names, capitals and cities. Scroll or pinch to zoom, drag to
  move. Top bar with your army's numbers, the date, pause and five speeds; a rail of panels on
  the left (those for later stages are greyed out); a news ticker along the bottom.
- **Choose your country.** Story offers the six major powers; Free-for-all offers every country
  with an army. (The two modes play the same until Story mode arrives in Stage H.)
- **Give orders.** Click one of your counters to select its divisions, shift-click to add
  another, then right-click a province to march there. If enemy divisions stand in it, that is
  an attack. Orders can be given while paused and show on the map at once.
- **A sidebar for everything you click:** your divisions (strength, organisation, supply,
  current order), a province, a foreign army, a country, a battle in progress and a finished
  battle with its reasons.
- **Outlook.** Before and during a battle the sidebar estimates how long each side can keep
  going and lists what is helping or hurting (terrain, digging in, supply, directions).
- **War and peace by hand.** Open a country and declare war or make peace. The test AI leads
  every country you are at war with. Diplomacy with rules comes in Stage F.
- **Fog of war.** You see foreign divisions only on and next to your own land and troops.
- **Map modes:** political, terrain, supply (overcrowded and cut-off provinces stand out) and
  diplomacy, each with a key.
- **Pause when attacked** (on by default) stops the clock when an enemy attacks one of your
  provinces. The game autosaves on the first of each month.
- **Keyboard:** Space, 1 to 5, full stop for one day, Tab through your armies, G then type a
  destination, H to halt, arrows and plus/minus for the map. Press ? for the list.
- Engine: `advance()`, `applyOrders()`, `visibleStacks()` and `outlook()`, all pure TypeScript
  with tests. 55 unit tests, including a bot that plays France against Germany twice from the
  same seed and gets the same war.
- Removed the plain map preview and "watch a test war" panel; the Map table replaces them.
- Saves from Stage B no longer load (a save now records which country you lead).

Not in this stage: production, money and manpower (Stage D), so losses are never replaced
beyond a slow trickle; AI countries starting wars of their own (Stage F); navy and air
(Stage G). Leaders' names and history cards come with Story mode (Stage H).

## War game, Stage B: land battles, supply and battle reports (2026-11-12)

- **Battles.** Ordering a division into a province held by enemy divisions starts a battle,
  fought one round a day. Terrain, digging in, supply and a little luck decide the damage.
  Infantry defends better than it attacks, armour breaks through on open ground and artillery
  wears down dug-in defenders. Only 8 divisions a side fight at once; attacking from more
  directions lets more join in.
- **Retreat and surrender.** A division at zero organisation falls back. If it is surrounded,
  it surrenders. Provinces change hands when the attackers walk in.
- **Supply.** Each province can feed a limited number of divisions and needs a link, through
  your own land, back to a depot. Short supply caps organisation; a cut-off division wastes
  away.
- **Battle reports.** Every finished battle records who won, the losses and up to three
  causes, biggest first, such as "attacking into mountains" or "the attackers had the numbers".
- **War and peace** exist as plain orders (the diplomacy around them is Stage F). Divisions can
  no longer cross neutral countries. A country surrenders when enemies hold 60% of its victory
  points.
- **A simple AI commander** and `npm run balance`, which runs 200 AI against AI wars and writes
  [docs/balance-stage-b.md](docs/balance-stage-b.md).
- **Watch a test war** in the app: pick a war, press Start and follow the front, the battle
  markers and the reports on the plain map.
- Starting armies now stand mostly in the homeland, with small garrisons overseas.
- New file [MODEL.md](MODEL.md) with every rule and number. Six new codex terms.
- 46 unit tests.
- Saves from Stage A no longer load (the game state has new parts).

Not in this stage: giving orders yourself (Stage C), air power, rivers, manpower and peace terms.

## One-command update (2026-11-12)

- `npm run update` pulls the newest code from GitHub, installs new libraries and opens the Mac
  app. It stops with a plain message if you have unsaved edits or no connection.

## War game, Stage A: the 1936 map, countries and marching armies (2026-11-12)

- The map of Europe, North Africa and the Near East on 1 January 1936: 183 provinces in
  31 countries, built from public-domain Natural Earth data by `npm run build:map`. It shows
  the borders of the time: Germany with Silesia, Pomerania and East Prussia, Poland reaching
  east to Wilno and Lwów, an independent Austria and Czechoslovakia, French North Africa and
  Italian Libya. Known gaps are listed in the README.
- Each province has a historical name, terrain, neighbours, victory points and, where it has
  one, a main city.
- The engine: `step(world, orders)` moves the world on one day. Divisions follow move and halt
  orders along the quickest route, at speeds set by their type and the terrain.
- Starting armies for every country (rough figures until Stage B).
- The app shows a plain preview of the map. Point at a province to see its name, owner,
  terrain and divisions.
- 25 unit tests, including a French division marching from Paris to Berlin.
- The Mac app (`npm run app`) was confirmed working on a MacBook after Stage 0.

Not in this stage: battles, supply, control of provinces changing hands, sea zones.

## War game, Stage 0: clean-up and Mac app shell (2026-11-12)

Black Swan is now a grand-strategy game set in Europe from 1936. The central bank game is kept
on the branch `central-bank-v0.2`.

- Removed the central bank engine, its screens, tests, bots and documents (about 2,900 lines).
- Kept and tidied what the war game reuses: seeded random numbers, charts and widgets, sound,
  the War Room theme, the title screen, the codex, save slots and keyboard help.
- New world outline in `src/sim/world.ts` (mode, seed, date) and saves that store the whole
  game state.
- Title screen with Story and Free-for-all; a placeholder game screen until the map exists.
- Codex restarted with 18 terms for the war game (military, political and economic).
- Added Tauri: `npm run app` opens the game as a Mac app, `npm run app:build` makes the .app.
- 9 unit tests.

Not yet checked: the Mac app itself. It can only be built on a Mac, so the first
`npm run app` on a MacBook is the real test.

## Stage 2: first playable version (2026-11-11)

- Run `npm run dev` to play. A title screen, an appointment letter where you pick the target
  and the seed, then 20 quarterly meetings and an end-of-term report.
- War Room screen: the situation with first-estimate tags, an inflation fan chart with the staff
  forecast (50% and 90% ranges), the five-member committee around the table with advice in
  their own voices, credibility gauge, approval, market expectations and a news feed.
- Decision panel: the rate dial, four statements (forward guidance) and currency purchases.
- After each decision: a newspaper front page with the market reaction.
- Briefing: "why did that happen?" chains that trace each big move back to its cause,
  including your own rate changes from quarters ago.
- Data Room: eight charts and a table of releases and revisions.
- End-of-term report: score, grade, four sub-grades, a timeline, and how the Taylor rule
  would have scored on exactly the same luck.
- Codex with 41 terms (the full 80+ comes in a later stage), shown as tooltips on underlined words.
- Three save slots plus an autosave; keyboard shortcuts for everything; sound made in code
  with a mute key; reduced-motion support.
- New event: the finance minister demands a rate cut (14 events in total).
- Animation uses CSS rather than the Motion library: it was enough, and keeps the game smaller.

## Stage 1: the economy engine (2026-11-11)

- Economic model of Kestria: a small open economy New Keynesian model with demand (IS curve),
  inflation (Phillips curve), anchored and unanchored expectations, Okun's law, the exchange rate,
  a bond yield curve, the lower bound, housing and credit, financial risk, the bank's FX reserves,
  credibility and approval. All explained in MODEL.md.
- Lags: rate changes hit spending mostly after 2 to 6 quarters and core inflation after 4 to 8;
  the exchange rate reacts at once.
- Noisy data: first estimates with errors, revised a quarter later and final after two.
- 13 events with clear causes and effects, paced so there are calm spells between them.
- Seeded random numbers: the same seed and decisions always replay the same game.
- Two target settings: 0 to 2% range (default) and 2% point.
- Scoring: a loss each quarter turned into points, letter grades, and four game-over states
  (fired, independence removed, hyperinflation, financial crisis).
- 15 unit tests, including: a hike lowers output and later inflation, supply shocks raise
  inflation while lowering output, low credibility makes disinflation costlier, and there is
  no long-run trade-off between inflation and unemployment.
- Bot playtest with six strategies; results in BALANCE.md.
- The neighbouring currency is now called the aurel (it was the cor in the mock-ups).
