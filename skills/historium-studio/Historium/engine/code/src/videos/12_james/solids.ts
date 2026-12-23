// Solid collision boxes for 12_james v2 (Navy Steel Deck, Beechwood Attic, Art-Deco Gimbels Rotunda).
type Box = [number, number, number, number, number, number, string];

const ROTUNDA_SOLIDS: Box[] = [
  [-21.2, -8.8, 0, 3.9, -5.5, -5.2, 'Gimbels Art-Deco teal back wall'],
  [-21.3, -21.0, 0, 3.9, -5.4, 12.2, 'rotunda left wall'],
  [-9.1, -8.8, 0, 3.9, -5.4, 12.2, 'rotunda right wall'],
  [-21.2, -8.8, 3.7, 4.1, -5.4, 12.2, 'rotunda ceiling'],
  [-16.0, -14.0, 0, 0.88, -1.78, -0.92, 'Gimbels staircase & 1963 TV centerpiece stand'],
];

const ATTIC_SOLIDS: Box[] = [
  [9.85, 16.15, 0, 3.6, -5.3, -5.0, 'attic beechwood back wall'],
  [9.85, 10.05, 0, 3.6, -5.2, 6.5, 'attic left wall'],
  [15.9, 16.15, 0, 3.6, -5.2, 6.5, 'attic right wall'],
  [9.9, 16.1, 3.4, 3.8, -5.2, 6.5, 'attic slanted roof'],
  [11.05, 12.95, 0, 0.80, -1.42, -0.60, 'attic coil winding bench'],
];

const NAVY_SOLIDS: Box[] = [
  [-7.5, 7.5, 0, 6.5, 11.8, 13.4, 'Navy steel bulkhead / jungle signal backdrop'],
  [-1.1, 1.1, 0, 0.84, 17.45, 18.45, 'Navy gauge / Slinky spring deck plinth'],
];

export const SOLIDS: Box[] = [
  ...ROTUNDA_SOLIDS,
  ...ATTIC_SOLIDS,
  ...NAVY_SOLIDS,
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter(
  (b) => b[2] < 1.2 && b[3] > 0.25,
);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
