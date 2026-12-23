// Solid collision boxes for logic & framing checks (06_rohwedder).
import {townSolids} from '../../engine/kits/downtown/townData';

type Box = [number, number, number, number, number, number, string];

const BAKERY_SOLIDS: Box[] = [
  [-4.15, 4.15, 0, 3.8, -12.15, -11.9, 'bakery back wall'],
  [-4.15, -3.92, 0, 3.8, -12.0, 4.15, 'bakery left wall'],
  [3.92, 4.15, 0, 3.8, -12.0, 4.15, 'bakery right wall'],
  [-4.15, -1.25, 0, 3.8, 3.92, 4.22, 'bakery front left'],
  [1.25, 4.15, 0, 3.8, 3.92, 4.22, 'bakery front right'],
  [-1.25, 1.25, 2.6, 4.8, 3.92, 4.25, 'bakery transom'],
  [-4.1, 4.1, 2.3, 3.05, 4.12, 5.25, 'awning CHILLICOTHE BAKERY'],
  [-4.15, 4.15, 3.62, 4.9, -12.1, 4.2, 'bakery roof'],
  [-3.95, -3.28, 0, 2.45, -10.8, -1.5, 'left bread racks'],
  [3.28, 3.95, 0, 2.45, -10.8, -1.5, 'right bread racks'],
  [-3.35, -1.65, 0, 1.1, 1.15, 2.05, 'checkout counter'],
  [2.15, 2.9, 0, 0.55, -5.8, -3.1, 'pastry display bench'],
  [-0.4, 1.1, 0, 0.76, -8.65, -7.75, 'oak demo table'],
  [4.28, 4.82, 0, 1.55, 5.7, 6.2, 'sliced bread kiosk'],
];

const WORKSHOP_SOLIDS: Box[] = [
  [9.85, 14.15, 0, 3.3, -1.65, -1.42, 'workshop back wall'],
  [9.85, 10.05, 0, 3.3, -1.5, 4.0, 'workshop left wall'],
  [13.95, 14.15, 0, 3.3, -1.5, 4.0, 'workshop right wall'],
  [9.9, 14.1, 3.15, 3.4, -1.55, 4.05, 'workshop ceiling'],
  [10.2, 12.6, 0, 0.9, -1.42, -0.68, 'watchmaker workbench'],
  [12.7, 13.9, 0, 1.75, -1.42, -0.82, 'workshop shelves'],
];

export const SOLIDS: Box[] = [
  ...townSolids(),
  ...BAKERY_SOLIDS,
  ...WORKSHOP_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25 && !b[6].startsWith('far car') && !b[6].startsWith('awning'),
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
