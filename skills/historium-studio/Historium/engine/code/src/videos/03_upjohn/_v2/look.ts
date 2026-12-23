// Lighting & time-of-day story for 03_upjohn:
//   indoor (pharmacy) -> day (sidewalk pain) -> indoor (druggists mock)
//   -> day (DRUG STORE rejection) -> workshop (spinning powder drum + blueprint)
//   -> indoor (pine plank & hammer vs thumb crush demo) -> golden (clinic -> drugstore -> seal crates) -> indoor (callback)
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'indoor'],
  [at('pain'), 'day'],
  [at('mock'), 'indoor'],
  [at('worse'), 'day'],
  [at('turn'), 'workshop'],
  [at('demo'), 'indoor'],
  [at('spread'), 'golden'],
  [at('end'), 'indoor'],
];

export const INTERIOR = {
  shots: ['turn', 'build'],
  centre: [12, 1.25] as [number, number],
  pool: [11.6, 0.88, -0.95] as [number, number, number],
  lamp: [11.55, 2.35, -0.55] as [number, number, number],
  lampPt: [11.55, 2.25, -0.55] as [number, number, number],
  cool: [13.1, 2.2, 1.8] as [number, number, number],
  warm: [11.4, 2.6, 0.2] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
