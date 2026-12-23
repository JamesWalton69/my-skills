// Solid collision boxes for 09_sadow v2 (clean zone separation across phases).
type Box = [number, number, number, number, number, number, string];

const CONCOURSE_SOLIDS: Box[] = [
  [-21.2, -8.8, 0, 3.9, -5.5, -5.2, 'concourse orange-walnut back wall'],
  [-21.3, -21.0, 0, 3.9, -5.4, 12.2, 'concourse left wall'],
  [-9.1, -8.8, 0, 3.9, -5.4, 12.2, 'concourse right wall'],
  [-21.2, -8.8, 3.7, 4.1, -5.4, 12.2, 'concourse ceiling'],
  [-15.85, -14.15, 0, 0.90, -1.75, -0.95, 'showroom inspection table & Macys display rack'],
];

const LOFT_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.3, -5.0, 'Brooklyn loft concrete back wall'],
  [9.85, 10.05, 0, 3.6, -5.2, 6.5, 'Brooklyn loft left wall'],
  [15.9, 16.15, 0, 3.6, -5.2, 6.5, 'Brooklyn loft right wall'],
  [9.9, 16.1, 3.4, 3.8, -5.2, 6.5, 'Brooklyn loft ceiling'],
  [10.9, 13.1, 0, 0.88, -1.45, -0.58, 'steel riveted maker bench'],
];

const TARMAC_SOLIDS: Box[] = [
  [-6.5, 6.5, 0, 7.5, 11.8, 13.4, 'Aruba terminal tower & jetliner backdrop'],
  [-0.95, 0.95, 0, 0.76, 17.5, 18.35, 'airport showcase plinth'],
];

export const SOLIDS: Box[] = [
  ...CONCOURSE_SOLIDS,
  ...LOFT_SOLIDS,
  ...TARMAC_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
