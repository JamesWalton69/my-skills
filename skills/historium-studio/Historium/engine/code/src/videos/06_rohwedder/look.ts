// Lighting & time-of-day story for 06_rohwedder:
//   indoor (hairpin bread hook & family slicing problem) -> day (morning breakfast sidewalk rush)
//   -> indoor (bakers scoff at slicer easel) -> day (1917 factory fire & charred blueprints)
//   -> workshop (midnight watchmaker epiphany + blades & wax-paper cutaway)
//   -> indoor (Frank Bench's Chillicothe bakery demo table) -> golden (nationwide sliced bread craze)
//   -> indoor (callback with sliced wrapped loaf & hairpin prototype)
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
