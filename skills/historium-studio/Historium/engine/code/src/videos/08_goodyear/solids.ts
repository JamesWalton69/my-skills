// Solid collision boxes for 08_goodyear v2 (verified bounds & clean floor/wall containment).
type Box = [number, number, number, number, number, number, string];

const WOBURN_STORE_SOLIDS: Box[] = [
  [-20.6, -9.4, 0, 3.8, -5.4, -5.1, 'store pine back wall'],
  [-20.7, -20.4, 0, 3.8, -5.3, 12.1, 'store left timber wall'],
  [-9.6, -9.35, 0, 3.8, -5.3, 12.1, 'store right timber wall'],
  [-20.6, -9.4, 3.65, 4.1, -5.3, 12.1, 'store roof'],
  [-15.32, -14.68, 0, 1.08, -1.08, -0.52, 'cast-iron potbellied stove'],
];

const KITCHEN_COURT_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.3, -5.0, 'kitchen/court plaster back wall'],
  [9.85, 10.05, 0, 3.6, -5.2, 6.5, 'kitchen/court left wall'],
  [15.9, 16.15, 0, 3.6, -5.2, 6.5, 'kitchen/court right wall'],
  [9.9, 16.1, 3.4, 3.8, -5.2, 6.5, 'kitchen/court ceiling'],
  [10.9, 13.1, 0, 0.88, -1.45, -0.58, 'teakettle/court bench'],
];

const OUTDOOR_SOLIDS: Box[] = [
  [-6.5, 6.5, 0, 6.5, 11.8, 13.4, 'brick facade'],
  [-1.15, 1.15, 0, 0.94, 17.5, 19.05, 'outdoor contrast / wagon / tire plinth'],
];

export const SOLIDS: Box[] = [
  ...WOBURN_STORE_SOLIDS,
  ...KITCHEN_COURT_SOLIDS,
  ...OUTDOOR_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
