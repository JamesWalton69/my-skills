// Lighting & time-of-day story for 09_sadow v2 (Manhattan Terrazzo Concourse -> Aruba Jet Tarmac -> Brooklyn Concrete Loft).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'indoor'],
  [at('idea'), 'day'],
  [at('build1'), 'workshop'],
  [at('mock'), 'indoor'],
  [at('spread'), 'golden'],
  [at('end'), 'day'],
];

export const INTERIOR = {
  shots: ['build1'],
  centre: [13.0, -1.0] as [number, number],
  pool: [12.0, 0.94, -1.0] as [number, number, number],
  lamp: [12.0, 2.38, -0.55] as [number, number, number],
  lampPt: [12.0, 2.25, -0.55] as [number, number, number],
  cool: [11.2, 2.1, -3.5] as [number, number, number],
  warm: [13.5, 1.8, -3.2] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
