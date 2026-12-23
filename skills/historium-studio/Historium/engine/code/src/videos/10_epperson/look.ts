// Lighting & time-of-day story for 10_epperson v2 (1905 SF Frosty Porch -> Neptune Beach Pier -> Federal Walnut Courtroom).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'workshop'],
  [at('problem'), 'day'],
  [at('idea'), 'workshop'],
  [at('mock'), 'golden'],
  [at('worse'), 'indoor'],
  [at('deal'), 'day'],
  [at('spread'), 'golden'],
  [at('end'), 'workshop'],
];

export const INTERIOR = {
  shots: ['hook', 'idea', 'build1', 'end'],
  centre: [13.0, -1.0] as [number, number],
  pool: [12.0, 0.94, -1.0] as [number, number, number],
  lamp: [12.0, 2.38, -0.55] as [number, number, number],
  lampPt: [12.0, 2.25, -0.55] as [number, number, number],
  cool: [11.2, 2.1, -3.5] as [number, number, number],
  warm: [13.5, 1.8, -3.2] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
