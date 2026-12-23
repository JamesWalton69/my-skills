// Lighting & time-of-day story for 02_brannock:
//   indoor (shoe store) -> day (sidewalk pinch) -> workshop (midnight sketches + Erector build)
//   -> indoor (clerks mock) -> day (rival SHOES shop rejection) -> indoor (demo table: turn/reason/three)
//   -> golden (store -> rival -> US Army spread) -> indoor (finale callback)
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

const at = (shot: keyof typeof SHOT_START) => SHOT_START[shot] / 30 - 0.001;

export const TOD: [number, Tod][] = [
  [0, 'indoor'],
  [at('pinch'), 'day'],
  [at('sketch'), 'workshop'],
  [at('mock'), 'indoor'],
  [at('worse'), 'day'],
  [at('turn'), 'indoor'],
  [at('spread'), 'golden'],
  [at('end'), 'indoor'],
];

export const INTERIOR = {
  shots: ['sketch', 'build'],
  centre: [12, 1.25] as [number, number],
  pool: [11.6, 0.88, -0.95] as [number, number, number],
  lamp: [11.55, 2.35, -0.55] as [number, number, number],
  lampPt: [11.55, 2.25, -0.55] as [number, number, number],
  cool: [13.1, 2.2, 1.8] as [number, number, number],
  warm: [11.4, 2.6, 0.2] as [number, number, number],
};

/** Keep night mood at 0 (the midnight workshop uses TOD 'workshop' practical lamp lighting). */
export const MOOD = (_f: number) => 0;
