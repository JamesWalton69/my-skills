// Solid collision boxes for 14_canary_box (Coal Mine Shaft -> Haldane Lab -> 1986 Pithead Tribute).
type Box = [number, number, number, number, number, number, string];

const MINE_SOLIDS: Box[] = [
  [-20.6, -9.4, 0, 3.8, -5.4, -5.1, 'coal seam back wall'],
  [-20.7, -20.4, 0, 3.8, -5.3, 12.1, 'mine left timber wall'],
  [-9.6, -9.35, 0, 3.8, -5.3, 12.1, 'mine right timber wall'],
  [-20.6, -9.4, 3.65, 4.1, -5.3, 12.1, 'mine timber roof'],
  [-15.42, -14.58, 0, 0.92, -1.25, -0.55, 'canary resuscitator pedestal'],
];

const LAB_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.3, -5.0, 'lab plaster back wall'],
  [9.85, 10.05, 0, 3.6, -5.2, 6.5, 'lab left wall'],
  [15.9, 16.15, 0, 3.6, -5.2, 6.5, 'lab right wall'],
  [9.9, 16.1, 3.4, 3.8, -5.2, 6.5, 'lab ceiling'],
  [11.35, 12.85, 0, 0.88, -1.38, -0.62, 'oxford lab oak workbench'],
];

const PITHEAD_SOLIDS: Box[] = [
  [-6.5, 6.5, 0, 6.5, 11.8, 13.4, 'colliery brick facade'],
  [-1.05, 1.05, 0, 0.88, 17.75, 18.95, '1986 retirement plinth'],
];

export const SOLIDS: Box[] = [
  ...MINE_SOLIDS,
  ...LAB_SOLIDS,
  ...PITHEAD_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
