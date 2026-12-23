// Lighting & time-of-day story for 13_hanway v2 (Rainy Fleet Street -> Georgian Arcade -> Paris Salon & Wellington Desk).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'workshop'],
  [at('problem'), 'day'],
  [at('idea'), 'indoor'],
  [at('build1'), 'day'],
  [at('mock'), 'workshop'],
  [at('worse'), 'indoor'],
  [at('deal'), 'day'],
  [at('end'), 'golden'],
];

export const INTERIOR = {
  shots: ['idea', 'worse', 'turn'],
  centre: [13.0, 1.25] as [number, number],
  pool: [12.0, 0.86, -1.0] as [number, number, number],
  lamp: [12.0, 2.55, -0.60] as [number, number, number],
  lampPt: [12.0, 2.35, -0.60] as [number, number, number],
  cool: [14.2, 2.4, 2.1] as [number, number, number],
  warm: [11.6, 2.7, 0.4] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
