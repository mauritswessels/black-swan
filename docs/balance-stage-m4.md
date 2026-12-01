# Balance check, Stage M4 (version 1.10.0): the Pacific war

Stage M4 brings the war with Japan onto the map in Story mode: Indochina, the oil embargo,
Japan's oil reserve, Pearl Harbor and the southern attack, Siam, the Dutch government in exile,
the American and Australian counter-offensive, the Soviet attack of 1945 and Japan's surrender.
It also adds aircraft carriers and limits aid to China to what the Burma Road and the Hump could
carry. The plan's checks for it:

> Japan takes the East Indies early in 1942, loses ground from 1943 and surrenders by the end of
> 1945. China's Lend-Lease is a few per cent of the total. The war in Europe plays as before.

## The Pacific

`scripts/pacific.ts` runs a Story game with AI players only and prints the Pacific once a month
(`npx vite-node scripts/pacific.ts -- <seed> [end] [1936|1939] [out.json]`): Japan's oil, what
the East Indies send and what is sunk on the way, Japanese divisions in the south, ships in the
Pacific, Lend-Lease, and who holds the key provinces. Three runs to 1946 (pac-1 and pac-3 from
1939, pac-2 from 1936):

| | pac-1 | pac-2 | pac-3 | Real history |
| --- | --- | --- | --- | --- |
| Japan into northern Indochina | 22 Sep 1940 | 22 Sep 1940 | 22 Sep 1940 | 22 Sep 1940 |
| Oil embargo (Japan has 18 months of oil) | 1 Aug 1941 | 1 Aug 1941 | 1 Aug 1941 | 1 Aug 1941 |
| Pearl Harbor and the southern attack | 7 Dec 1941 | 7 Dec 1941 | 7 Dec 1941 | 7 Dec 1941 |
| Japanese divisions in the south, mid 1942 | 10 to 24 | 6 to 12 | 13 to 18 | about 11 |
| Oil from the East Indies at best (months of need a month) | 0.85 | 0.6 | 0.6 | about 0.4 in 1943 |
| Tankers sunk on the way home, late 1944 | 45% | 60% | 77 to 85% | most |
| Japan's oil runs out | Oct 1944 | Jun 1943 | Oct 1944 | early 1945 |
| Japan surrenders | 28 Apr 1945 | 12 May 1945 | 17 Apr 1945 | 15 Aug 1945 |
| Speed (ms a day) | 39 | 31 | 41 | |

So the shape is right: Japan takes Malaya, Borneo, the Philippines and in most runs Sumatra and
Java in the first months of 1942, its oil reserve runs down, the East Indies refill a little of
it until American submarines cut the route in 1944, and Japan surrenders in the spring of 1945
in every run. That is about four months early, like Germany (which falls in the autumn of 1944
in these runs, so the Soviet Union comes in at the earliest date Yalta allows, 12 May 1945).
Siam takes and holds Malaya and Burma beside Japan, and gives them back at the peace.

Aid to China: in the first three runs, with higher caps, China got 3,100 to 3,900 factory-days of
equipment by the end of the war against 13,000 to 14,000 for Britain (in 1.9 it got about as much
as Britain). With the final caps (20 a month by the Burma Road, then 3 a month over the Hump from
May 1942, rising by 2 a month to 80) a fourth run, pac-4 from 1939, gives China 1,550 against
12,800 for Britain and 5,800 for the Soviet Union: about 8% of all Lend-Lease, against a real 3
to 5%. In that run too Japan takes the Indies, runs out of oil in October 1944 and surrenders on
13 April 1945, and Siam makes peace and gives back Malaya and Burma.

## Europe: 1.9 against 1.10

`node scripts/sweep.mjs <label> 1936|1939 8 4` with the same seeds for 1.9 (main) and 1.10.
A date is the median of the runs where it happened; brackets give the earliest and latest month.

| | 1.9 from 1936 (8) | 1.10 from 1936 (8) | 1.9 from 1939 (8) | 1.10 from 1939 (8) |
| --- | --- | --- | --- | --- |
| Poland surrenders | 5 Oct 1939 | 5 Oct 1939 | 29 Sep 1939 | 29 Sep 1939 |
| France falls | 21 Jul 1940 | 21 Jul 1940 | 7 Aug 1940 | 7 Aug 1940 |
| Greece falls | 8 of 8, 4 Sep 1941 | 8 of 8, 14 Aug 1941 | 8 of 8, 21 Aug 1941 | 8 of 8, 18 Aug 1941 |
| Soviet Union surrenders | 0 of 8 | 0 of 8 | 1 of 8 (Mar 1942) | 1 of 8 (Sep 1943) |
| Italy's armistice | 8 of 8, 14 Sep 1943 | 6 of 8, 5 Oct 1943 | 7 of 8, 16 Sep 1943 | 7 of 8, 22 Sep 1943 |
| Germany surrenders | 8 of 8, 13 Nov 1944 (Mar 1944 to May 1945) | 8 of 8, 31 Oct 1944 (Mar 1944 to Feb 1945) | 7 of 8, 2 Aug 1944 (Nov 1943 to Dec 1944) | 6 of 8, 8 Sep 1944 (Jul 1944 to Nov 1944) |
| Speed (ms a day) | 24 | 36 | 31 | 46 |

Europe plays about as before: the dates up to 1941 are the same, and Germany falls within a few
weeks of 1.9 (in one 1939 run it holds out past the end of the run). The bad seed 1939-4 still
loses the Soviet Union, as it did in 1.9. Italy's armistice is missing in two of the 1936 runs
(Britain and America now also fight in the Pacific); one to watch in the balance pass.

## Changes made while tuning

- The army commander plans landings one at a time with whatever the fronts leave over, so the
  Japanese landings never went in. The Pacific landings (operations marked `wave`) are now
  ordered on their timetable by `pacificAi.ts`, and fleets already off a beach stay there until
  it is taken.
- Japan's army was all in China. On the day of the attack an AI Japan forms its Southern Army:
  13 divisions leave China for Formosa, Hainan, Indochina and Kyushu.
- Britain's allies (Egypt, Iraq, and the Soviet Union despite its neutrality pact) declared war on
  Japan to keep their promises to Britain. A small European country is no longer drawn into
  Japan's war, and a neutrality pact with an attacker from beyond Europe holds.
- America's new ships all joined the Atlantic fleet, and its Pacific fleet bled away. At war
  with Japan its new carriers, battleships and submarines now join a Pacific Fleet on the west
  coast.

## Known gaps

- Japan surrenders about four months early, because Germany does (the second balance pass).
- About 45% slower a day than 1.9 (36 to 46 ms a day in the sweeps against 24 to 31), within the 60 ms budget.
- Siam's army does much of the fighting in Malaya and Burma; Japan's own divisions do less.
- The Burma campaign of 1944 and 1945 (Imphal, the British return to Mandalay) is thin: Britain
  lands at Rangoon in May 1945 (Operation Dracula) but rarely fights in Upper Burma.
