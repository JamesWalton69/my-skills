// Solid collision boxes for 11_durand v2 (Camp Meadow, Stone Forge, Brick Deli).
type Box = [number, number, number, number, number, number, string];

const DELI_SOLIDS: Box[] = [
  [-21.2, -8.8, 0, 3.9, -5.5, -5.2, 'deli mustard pressed-tin back wall'],
  [-21.3, -21.0, 0, 3.9, -5.4, 12.2, 'deli left wall'],
  [-9.1, -8.8, 0, 3.9, -5.4, 12.2, 'deli right wall'],
  [-21.2, -8.8, 3.7, 4.1, -5.4, 12.2, 'deli ceiling'],
  [-15.95, -14.05, 0, 0.88, -1.75, -0.95, 'oak corner deli counter'],
];

const FORGE_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.3, -5.0, 'stone forge back wall'],
  [9.85, 10.05, 0, 3.6, -5.2, 6.5, 'stone forge left wall'],
  [15.9, 16.15, 0, 3.6, -5.2, 6.5, 'stone forge right wall'],
  [9.9, 16.1, 3.4, 3.8, -5.2, 6.5, 'stone forge timber roof'],
  [11.05, 12.95, 0, 0.80, -1.42, -0.60, 'iron forge anvil workbench'],
];

const CAMP_SOLIDS: Box[] = [
  [-7.5, 7.5, 0, 6.5, 11.8, 13.4, '1810 Napoleonic campaign tents'],
  [-1.1, 1.1, 0, 0.84, 17.45, 18.45, 'stump & brass camp ration stand'],
];

export const SOLIDS: Box[] = [
  ...DELI_SOLIDS,
  ...FORGE_SOLIDS,
  ...CAMP_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
