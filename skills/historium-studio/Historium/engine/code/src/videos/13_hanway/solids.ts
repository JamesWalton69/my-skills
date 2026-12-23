// Solid collision boxes for 13_hanway v2 (Fleet Street Square, St. James Limestone Arcade, Paris Salon).
type Box = [number, number, number, number, number, number, string];

const ARCADE_SOLIDS: Box[] = [
  [-21.2, -8.8, 0, 4.1, -5.5, -5.2, 'St. James Georgian limestone colonnade back wall'],
  [-21.3, -21.0, 0, 4.1, -5.4, 12.2, 'arcade left balustrade wall'],
  [-9.1, -8.8, 0, 4.1, -5.4, 12.2, 'arcade right balustrade wall'],
  [-21.2, -8.8, 3.85, 4.25, -5.4, 12.2, 'arcade portico ceiling'],
  [-16.05, -13.95, 0, 0.86, -1.80, -0.90, 'St. James crimson velvet umbrella display counter'],
];

const SALON_SOLIDS: Box[] = [
  [9.3, 16.7, 0, 3.8, -5.3, -5.0, 'Paris damask back wall'],
  [9.3, 9.5, 0, 3.8, -5.2, 6.8, 'salon left wall'],
  [16.5, 16.7, 0, 3.8, -5.2, 6.8, 'salon right wall'],
  [9.35, 16.65, 3.55, 3.95, -5.2, 6.8, 'salon gilded plaster ceiling'],
  [11.05, 12.95, 0, 0.80, -1.42, -0.60, 'mahogany parasol & study desk'],
];

const FLEET_SOLIDS: Box[] = [
  [-8.0, 8.0, 0, 6.8, 11.8, 13.4, 'Fleet Street ashlar archway & gas lamps backdrop'],
  [-1.08, 1.08, 0, 0.86, 17.45, 18.45, 'Fleet Street wet stone bollard & canopy plinth'],
];

export const SOLIDS: Box[] = [
  ...ARCADE_SOLIDS,
  ...SALON_SOLIDS,
  ...FLEET_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
