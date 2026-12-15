/**
 * Fortress cities: big cities ringed with forts, or turned into fortresses, that held out under siege.
 *
 * Attacking one is like attacking up into hills: each division attacking the province hits
 * at FORTRESS_ATTACK (70%) of its power, whoever holds it. The defenders fight from forts,
 * cellars and barricades, street by street.
 *
 * Warsaw: the province map is coarse, and Warsaw's province touches Germany on several sides,
 * so without its forts one battle there ended the Polish war in under three weeks. The real city
 * held a three-week siege. Königsberg, Breslau, Budapest and Berlin (1.11): the sieges of 1944 and
 * 1945, which held up the Red Army for weeks and months on the way to Berlin.
 */
import { PROVINCES } from './map';

export const FORTRESS_ATTACK = 0.7;

/** Each fortress city by name, and what happened there. */
export const FORTRESSES: { city: string; history: string }[] = [
  {
    city: 'Warsaw',
    history: 'Warsaw, with the old Russian forts around it and the fortress of Modlin to the north, was besieged from 8 to 28 September 1939. The first German tank attack on the city, on 9 September, was thrown back. It gave in after three weeks of shelling and bombing, with its water and food running out.',
  },
  // 1.11: the fortress cities of 1944 and 1945. Hitler ordered them held to the last man, and they
  // held out long after the front had passed them by.
  {
    city: 'Königsberg',
    history: 'Königsberg, ringed with forts of the 1870s, was cut off by the Red Army at the end of January 1945 and held until 9 April, after a storm of four days. Most of its people had died or fled.',
  },
  {
    city: 'Breslau',
    history: 'Breslau was declared a fortress in August 1944 and surrounded on 13 February 1945. It held out for almost three months, until 6 May, four days after Berlin fell, and was left in ruins.',
  },
  {
    city: 'Budapest',
    history: 'Budapest was besieged from 26 December 1944 to 13 February 1945, one of the longest and bloodiest sieges of a city in the war: the Germans and Hungarians fought for it street by street, and Pest and Buda were taken one after the other.',
  },
  {
    city: 'Berlin',
    history: 'The battle for Berlin began on the Seelow Heights on 16 April 1945. Two Soviet fronts with two and a half million men took the city street by street in two weeks; Hitler killed himself on 30 April and the city surrendered on 2 May.',
  },
];

const idOf = (city: string): number => {
  const p = PROVINCES.find((q) => q.city === city) ?? PROVINCES.find((q) => q.name === city);
  if (!p) throw new Error(`fortresses.ts: no province with the city ${city}`);
  return p.id;
};

const BY_PROVINCE = new Map(FORTRESSES.map((f) => [idOf(f.city), f]));

/** The fortress city in a province, if there is one. */
export const fortressAt = (province: number): { city: string; history: string } | null => BY_PROVINCE.get(province) ?? null;

/** What attackers keep of their power attacking this province: FORTRESS_ATTACK for a fortress city, else 1. */
export const fortressAttack = (province: number): number => (BY_PROVINCE.has(province) ? FORTRESS_ATTACK : 1);
