// Lighting & time-of-day story for 12_james v2 (USS Navy Warship Deck -> Beechwood Attic -> Gimbels Art-Deco Rotunda & 1963 TV).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [at('idea'), 'workshop'],
  [at('mock'), 'indoor'],
  [at('turn'), 'golden'],
  [at('deal'), 'indoor'],
  [at('spread'), 'day'],
  [at('end'), 'golden'],
];

export const INTERIOR = {
  shots: ['idea', 'build1'],
  centre: [13.0, -1.0] as [number, number],
  pool: [12.0, 0.92, -1.0] as [number, number, number],
  lamp: [12.0, 2.38, -0.55] as [number, number, number],
  lampPt: [12.0, 2.25, -0.55] as [number, number, number],
  cool: [11.2, 2.1, -3.5] as [number, number, number],
  warm: [13.5, 1.8, -3.2] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
