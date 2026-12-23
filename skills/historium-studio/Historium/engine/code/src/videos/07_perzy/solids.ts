// Solid collision boxes for 07_perzy v2 (zero <Town />, zero checkered Store).
type Box = [number, number, number, number, number, number, string];

const SURGERY_SOLIDS: Box[] = [
  [-20.1, -9.9, 0, 3.8, -4.15, -3.9, 'surgery back wall'],
  [-20.15, -19.9, 0, 3.8, -4.0, 6.2, 'surgery left wall'],
  [-10.1, -9.85, 0, 3.8, -4.0, 6.2, 'surgery right wall'],
  [-20.1, -9.9, 3.65, 4.1, -4.1, 6.2, 'surgery roof'],
  [-15.85, -14.15, 0, 0.85, -0.35, 0.75, 'operating table'],
  [-15.35, -14.65, 0, 1.45, -0.95, -0.35, 'surgical lamp stand'],
];

const KILN_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.15, -4.9, 'kiln back brick wall'],
  [9.85, 10.05, 0, 3.6, -5.0, 3.5, 'kiln left wall'],
  [15.9, 16.15, 0, 3.6, -5.0, 3.5, 'kiln right wall'],
  [9.9, 16.1, 3.35, 3.8, -5.05, 3.55, 'kiln vaulted ceiling'],
  [10.9, 13.1, 0, 0.9, -1.45, -0.58, 'stone glassmaker bench'],
  [13.4, 15.6, 0, 2.3, -4.85, -3.6, 'brick annealing furnace'],
];

const COURTYARD_SOLIDS: Box[] = [
  [-6.5, 6.5, 0, 10.5, 11.4, 13.2, 'St Stephens Cathedral facade'],
  [2.55, 4.25, 0, 0.92, 17.6, 18.65, 'Christkindlmarkt snow globe stall counter'],
  [-3.6, -2.4, 0, 0.75, 19.1, 20.1, 'Paris comparison display table'],
  [-0.45, 0.45, 0, 0.85, 19.05, 19.95, 'monument bronze globe plinth'],
];

export const SOLIDS: Box[] = [
  ...SURGERY_SOLIDS,
  ...KILN_SOLIDS,
  ...COURTYARD_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];