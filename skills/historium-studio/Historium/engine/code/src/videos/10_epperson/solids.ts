// Solid collision boxes for 10_epperson v2 (1905 Porch, Courtroom, Neptune Beach Boardwalk).
type Box = [number, number, number, number, number, number, string];

const COURTROOM_SOLIDS: Box[] = [
  [-21.2, -8.8, 0, 4.0, -5.5, -5.2, 'courtroom marble back wall'],
  [-21.3, -21.0, 0, 4.0, -5.4, 12.2, 'courtroom left wall'],
  [-9.1, -8.8, 0, 4.0, -5.4, 12.2, 'courtroom right wall'],
  [-21.2, -8.8, 3.8, 4.2, -5.4, 12.2, 'courtroom coffered ceiling'],
  [-15.95, -14.05, 0, 0.88, -1.75, -0.95, 'courtroom brass-split dessert evidence table'],
  [-16.4, -13.6, 0, 1.25, -4.4, -3.5, 'courtroom background judge bench'],
];

const PORCH_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.3, -5.0, 'porch clapboard back wall'],
  [9.85, 10.05, 0, 3.6, -5.2, 6.5, 'porch left wall'],
  [15.9, 16.15, 0, 3.6, -5.2, 6.5, 'porch right wall'],
  [9.9, 16.1, 3.4, 3.8, -5.2, 6.5, 'porch roof eaves'],
  [11.05, 12.95, 0, 0.78, -1.4, -0.62, 'redwood porch table'],
];

const BOARDWALK_SOLIDS: Box[] = [
  [-7.5, 7.5, 0, 8.5, 11.8, 13.4, 'Neptune Beach pier rollercoaster & Ferris wheel backdrop'],
  [-1.3, 1.3, 0, 0.92, 17.4, 18.45, 'boardwalk dessert stand / freezer plinth'],
];

export const SOLIDS: Box[] = [
  ...COURTROOM_SOLIDS,
  ...PORCH_SOLIDS,
  ...BOARDWALK_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
