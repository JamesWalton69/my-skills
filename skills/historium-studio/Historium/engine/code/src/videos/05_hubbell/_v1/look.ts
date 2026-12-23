// Lighting & time-of-day story for 05_hubbell:
//   indoor (separable plug hero) -> indoor (overhead ceiling socket cord) -> day (sidewalk tangled wires & sparks)
//   -> indoor (merchants mock blueprint) -> day (unsold plain sockets at store) -> workshop (nighttime pull-chain epiphany & brass two-blade cutaway)
//   -> indoor (flatirons, desk fans & two-prong plug demo) -> golden (twin-slot receptacles nationwide) -> indoor (wall plug callback)
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'indoor'],
  [at('mess'), 'day'],
  [at('mock'), 'indoor'],
  [at('worse'), 'day'],
  [at('turn'), 'workshop'],
  [at('deal'), 'indoor'],
  [at('spread'), 'golden'],
  [at('end'), 'indoor'],
];

export const INTERIOR = {
  shots: ['turn', 'build'],
  centre: [12, 1.25] as [number, number],
  pool: [11.65, 0.88, -0.95] as [number, number, number],
  lamp: [11.55, 2.35, -0.55] as [number, number, number],
  lampPt: [11.55, 2.25, -0.55] as [number, number, number],
  cool: [13.1, 2.2, 1.8] as [number, number, number],
  warm: [11.4, 2.6, 0.2] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
