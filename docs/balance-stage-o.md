# Balance check, Stage O (version 1.11.0): the second balance pass

Stage O is a balance pass before multiplayer. Its main aim, from the plan:

> Germany falls around August to November 1944 but should fall near May 1945; Japan surrenders
> early as a knock-on. Also look at the known gaps: the U-boats gone by the end of 1940, Italy's
> armistice missed in some 1936 runs, Burma thin in 1944-45, China's inflation too low, and no
> capital garrison.

Method: `node scripts/sweep.mjs <label> 1936|1939 8 4` plays eight whole Story-mode wars with AI
players only from each start, the same seeds for the old version (1.10.0, main) and the new one.
Runs are chaotic, so a date below is the median of the runs where it happened, with the earliest
and latest in brackets. `scripts/track.ts` now also records Mussolini's fall, Rome, Burma and
Japan, U-boats, Britain's lost imports and Chinese prices; `scripts/collapse.ts` follows the end of
Germany week by week (`npx vite-node scripts/collapse.ts -- <seed> <1936|1939> <from> [end]`).
It took nine rounds of changes and sweeps; this report gives the first (1.10) and the last.

## Why Germany fell early

Following the last year of the war week by week in the 1.10 runs showed four causes:

1. **Nobody guarded the West.** Germany kept 0 to 4 divisions in France in 1943 and 1944, so the
   landings in Normandy met nobody and reached the Rhine in weeks. (Really about 60 divisions.)
2. **Nobody held Italy.** After the armistice about 30 Italian divisions joined the Allies, and
   with no German divisions sent south they walked up the empty peninsula into Austria.
3. **Germany gave up too soon.** It surrendered the day Berlin fell, often with 250 divisions
   still in the field, and in some runs because it had lost the land it had conquered and
   annexed (which counted for a quarter) with hardly an enemy soldier in Germany itself. In one
   run Germany gave up with 14 of its 68 home victory points lost.
4. **The Red Army never stopped.** The Soviets went from the old Polish border to Berlin in one
   to three months. In 1944 they stopped on the Vistula for five months, out of supply.

Berlin itself was often empty: in one run a Soviet thrust took it in January 1944 with 300
German divisions in the field.

## What changed

| Change | Rule | History |
| --- | --- | --- |
| Unconditional surrender | From 24 January 1943 a fascist Germany at war with Britain or America gives up only when the enemy holds 75% of the victory points of its own 1936 land with Berlin, or 85% without. Annexed land counts for nothing. | Casablanca: nothing less than unconditional surrender was accepted, and Germany fought until Berlin had fallen. |
| The Atlantic Wall | An AI Germany keeps 6% of its divisions on the coast from Holland to Provence from March 1942, 15% from November 1943. | Directive 40 (1942) and Directive 51 (1943): about 60 divisions in the West by June 1944. |
| Germany holds Italy | When Mussolini falls up to 16 German divisions move into Italy (Operation Alaric), and a guard of up to 16 stays there. After the armistice an AI Italy keeps only 8 divisions, nearest the front. | About 16 to 20 German divisions in Italy from the autumn of 1943; the Italian Co-Belligerent Army was small. |
| Italy always changes sides | The armistice now also happens when Italy's fascist government had already fallen in a stability crisis (missed in 3 of 16 runs before). | |
| The Vistula halt | The first time the Red Army reaches the Vistula (from July 1943) it attacks at x 0.65 for 165 days. | August 1944 to January 1945. |
| The defence of Germany | Once an enemy stands on German soil: 10 divisions in Berlin, and 4 Volkssturm divisions (strength 40) every 15 days in the threatened provinces, up to 48. Königsberg, Breslau, Budapest and Berlin are fortresses. | The fortress cities of 1944-45; the Volkssturm from October 1944. |
| U-boats | Germany builds a few more submarines (4% of its navy budget, was 3%); escorts sink submarines at 0.15% a day per escort strength (was 0.4%); from April 1943 British, American and Canadian escorts count three times. | The U-boats were at their strongest in 1942 and lost the battle in May 1943. |
| Smaller | Germany sends a twentieth of its army overseas at most (was an eighth); the Indian Army grows by a division every 60 days to 16 (was 90 days to 10); Japan alone surrenders at a score of 7 (was 6). | Rommel had about 3 German divisions; the Indian Army grew to 2.5 million men. |

## Germany and Japan: 1.10 against 1.11

| | 1.10 from 1936 (8) | 1.11 from 1936 (8) | 1.10 from 1939 (8) | 1.11 from 1939 (8) |
| --- | --- | --- | --- | --- |
| Poland surrenders | 5 Oct 1939 | 3 Oct 1939 | 29 Sep 1939 | 2 Oct 1939 |
| France falls | 21 Jul 1940 | 2 Aug 1940 | 7 Aug 1940 | 22 Aug 1940 |
| Greece falls | 14 Aug 1941 | 2 Aug 1941 | 18 Aug 1941 | 14 Aug 1941 |
| Soviet Union surrenders | 0 of 8 | 0 of 8 | 1 of 8 (Sep 1943) | 1 of 8 (Sep 1942) |
| Mussolini falls | 6 of 8, 20 Aug 1943 | 8 of 8, 31 Jul 1943 | 7 of 8, 7 Aug 1943 | 8 of 8, 31 Jul 1943 |
| Italy's armistice | 6 of 8, 5 Oct 1943 | 8 of 8, 15 Sep 1943 | 7 of 8, 22 Sep 1943 | 8 of 8, 15 Sep 1943 |
| Germany surrenders | 8 of 8, 31 Oct 1944 (Mar 1944 to Feb 1945) | 8 of 8, late Dec 1944 (Sep 1944 to Apr 1945) | 6 of 8, 8 Sep 1944 (Jul 1944 to Nov 1944) | 7 of 8, 12 Nov 1944 (Jul 1944 to Feb 1945) |
| Japan surrenders | 15 Apr 1945 (Apr to May 1945) | 12 May 1945 (May to Jul 1945) | 16 Apr 1945 (Apr to May 1945) | 12 May 1945 (all 12 May) |
| Speed (ms a day) | 34 | 35 | 52 | 46 |

Real history: Mussolini fell on 25 July 1943, the armistice was announced on 8 September 1943,
Germany surrendered on 8 May 1945 and Japan on 15 August 1945. (The 1939 run with no German
surrender is the one where the Soviet Union gave up in September 1942: an alternate history.)

Each run, Germany's surrender:

| Seed | 1.10 | 1.11 | | Seed | 1.10 | 1.11 |
| --- | --- | --- | --- | --- | --- | --- |
| 1936-1 | 1 Jan 1945 | 15 Dec 1944 | | 1939-1 | 26 Nov 1944 | none (Soviet Union gave up) |
| 1936-2 | 24 Oct 1944 | 5 Apr 1945 | | 1939-2 | 22 Sep 1944 | 12 Nov 1944 |
| 1936-3 | 29 Mar 1944 | 2 Jan 1945 | | 1939-3 | 8 Aug 1944 | 13 Jan 1945 |
| 1936-4 | 13 Oct 1944 | 15 Feb 1945 | | 1939-4 | none | 28 Dec 1944 |
| 1936-5 | 8 Nov 1944 | 22 Sep 1944 | | 1939-5 | 27 Aug 1944 | 29 Jul 1944 |
| 1936-6 | 25 Feb 1945 | 28 Apr 1945 | | 1939-6 | 11 Jul 1944 | 3 Feb 1945 |
| 1936-7 | 27 Jun 1944 | 18 Nov 1944 | | 1939-7 | 20 Sep 1944 | 10 Oct 1944 |
| 1936-8 | 25 Dec 1944 | 27 Nov 1944 | | 1939-8 | none | 17 Oct 1944 |

So the war in Europe now lasts about two months longer in the middle run, and the very early
ends are gone from the 1936 start (the earliest is September 1944, was March 1944). Four runs of
fifteen end in February 1945 or later, and two in April 1945, against one run in fourteen before.
Germany still falls about four to five months early in the middle run: see the gaps below.

Japan now nearly always surrenders after the Soviet attack (12 May 1945 is the earliest date
the Yalta rule allows, three months after Germany's surrender in the runs where Germany falls
early), and later when Germany holds out longer. Real: 15 August 1945.

## The Battle of the Atlantic

Medians of the 16 runs, both starts alike:

| | Sep 1940 | Jan 1941 | Jan 1942 | Jan 1943 | Jun 1943 | Jan 1944 |
| --- | --- | --- | --- | --- | --- | --- |
| German submarine flotillas, 1.10 | 3 | 0 | 0 to 1 | 0 | 0 | 0 |
| German submarine flotillas, 1.11 | 17 | 17 | 18 | 19 | 18 | 12 |
| Britain's imports lost at sea, 1.10 | 13% | 0 to 1% | 0% | 0 to 1% | 0 to 1% | 0% |
| Britain's imports lost at sea, 1.11 | 45% | 39% | 37% | 40% | 20% | 14% |

The U-boats now stay in the fight until the spring of 1943 and then lose it, as in history.
Britain's losses are higher than in history; the share here is a pressure on the British
economy, which still holds in every run.

## Italy

Mussolini now falls in every run, 25 July to 23 August 1943, and the armistice follows six weeks
later, 9 September to 8 October 1943. Germany sends 16 divisions south when he falls, and Italy
keeps 8. The Allies no longer march from Italy into Austria; instead the Italian front now
stands still: Rome is in Allied hands before Germany's surrender in only 3 of 16 runs (really
4 June 1944).

## Burma, China and Berlin

- **Burma.** With a bigger Indian Army Britain holds India in every run, but it still retakes
  Burma only at Japan's surrender in almost every run (really in the spring of 1945).
- **China's inflation.** Not changed in this pass: Chinese prices rise about 35 to 50 times by
  January 1945 (really several hundred times). It needs its own look at China's war finance.
- **The capital garrison.** No broad rule (one tried in 1.6 broke other fronts), but Germany now
  keeps 10 divisions in Berlin once enemies are on German soil, and the Volkssturm fills the
  empty provinces in front of them. The January 1944 run above now lasts until February 1945.

## Gaps left

- **Germany still falls early in the middle run** (December 1944 from 1936, November 1944 from
  1939, against May 1945). The main cause now is earlier in the war: the Red Army reaches the
  German border around July 1944 in most runs, three to six months early (really East Prussia in
  October 1944 and the Oder in January 1945), so the eastern front in 1943 and early 1944 moves
  too fast. Fixing that means looking at both armies' strength in 1943-44, which is a bigger job
  than this pass.
- The Italian front stands still after the armistice (Rome falls in 3 of 16 runs).
- Burma is retaken only at the peace; China's inflation is too low.
- Britain loses more of its imports at sea in 1940-42 than it really did.
- Speed: about the same as 1.10 (35 ms a day from 1936; 46 from 1939, measured with four runs
  at once).

## Tests

349 tests and the 2 speed tests pass. `tests/balance11.test.ts` (14 tests) checks each new rule
on its own: unconditional surrender, Italy's change of sides after a crisis, Operation Alaric
and the guard in Italy, the Atlantic Wall and the AI filling it, the defence of Berlin, the
Vistula halt, the Volkssturm, the escorts of 1943, Japan's surrender score, the smaller German
expedition and the fortress cities. The save version is unchanged (15): the new rules need no
new saved state except a counter for the Volkssturm, which old saves simply start at zero.
