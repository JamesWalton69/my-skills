// Set, props & textures for 06_rohwedder:
//   - Chillicothe Bakery & Rohwedder Showroom (x = -4.1..4.1, z = -12..4.12) with bread shelves, burgundy-cream awning, oak demo table
//   - Midnight Watchmaker Workshop (x = 10..14, z = -1.5..4.0) with starry night window, slicer blueprints, desk lamp
//   - Downtown Street (Town, Cars, FIVE & DIME at -25.4..-20)
//   - Hero Props: HairpinLoafHero, CrushedBreadTable, SlicerEasel, CharredFireCrate, WaxWrapSlicerCutaway, KleenMaidLoaf, SlicedBreadKiosk
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {
  drawBrick,
  drawClock,
  drawDay,
  drawPegboard,
  drawPlaque,
  drawRegister,
  drawTag,
  drawTiles,
  drawWallpaper,
  drawWood,
} from '../../engine/look/draw';
import {shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '06_rohwedder/voice.wav',
  bed: '06_rohwedder/bed.wav',
};

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const sph = new THREE.SphereGeometry(1, 16, 12);
const plane = new THREE.PlaneGeometry(1, 1);
const circ = new THREE.CircleGeometry(1, 24);
const cone = new THREE.CylinderGeometry(0.32, 1, 1, 18, 1, true);

const cv = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const tex = (c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

function paintBakeryWindow() {
  const c = cv(256, 208), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 208);
  gr.addColorStop(0, '#6a3e28');
  gr.addColorStop(1, '#2b1912');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 208);
  g.fillStyle = '#8e2d26';
  g.fillRect(0, 148, 256, 60);
  g.fillStyle = '#f2e3c0';
  g.fillRect(0, 142, 256, 8);
  for (let i = 0; i < 4; i++) {
    const x = 36 + i * 56;
    g.fillStyle = '#d9a04a';
    g.beginPath();
    g.ellipse(x, 122, 20, 14, 0, 0, 7);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.fillStyle = '#fbf3e0';
  g.font = `900 18px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('CHILLICOTHE BAKERY', 128, 28);
  g.font = `900 13px ${FONT}`;
  g.fillText('FRESH LOAVES · KLEEN MAID', 128, 48);
  return tex(c);
}

function paintBakeryAwning() {
  const c = cv(512, 128), g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 === 0 ? '#a8362a' : '#fbf3e0';
    g.fillRect(i * 32, 0, 32, 128);
  }
  g.fillStyle = 'rgba(0,0,0,0.14)';
  g.fillRect(0, 96, 512, 32);
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeRect(2, 2, 508, 124);
  return tex(c);
}

function paintNightWin() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#101d3b');
  gr.addColorStop(1, '#263e70');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#ffe98a';
  g.beginPath();
  g.arc(180, 62, 24, 0, 7);
  g.fill();
  g.fillStyle = '#152548';
  g.beginPath();
  g.arc(192, 56, 20, 0, 7);
  g.fill();
  g.fillStyle = '#ffffff';
  for (const [x, y] of [[42, 48], [88, 34], [122, 82], [60, 122], [218, 126]]) {
    g.beginPath();
    g.arc(x, y, 3.5, 0, 7);
    g.fill();
  }
  g.fillStyle = '#0c1528';
  g.fillRect(0, 182, 256, 74);
  g.fillRect(28, 140, 52, 42);
  g.fillRect(156, 152, 60, 30);
  return tex(c);
}

function paintSlicerBlueprint() {
  const c = cv(512, 384), g = c.getContext('2d')!;
  g.fillStyle = '#1b4a82';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(220,242,255,0.22)';
  g.lineWidth = 1.5;
  for (let x = 24; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 24; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#ffffff';
  g.lineWidth = 5;
  // Row of vertical blades over sliced loaf + wrap roller
  g.strokeRect(110, 150, 220, 120);
  for (let i = 0; i < 6; i++) {
    const bx = 135 + i * 32;
    g.beginPath(); g.moveTo(bx, 90); g.lineTo(bx, 255); g.stroke();
  }
  g.strokeStyle = '#ffd25a';
  g.beginPath(); g.arc(385, 190, 42, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(343, 190); g.lineTo(290, 260); g.stroke();
  g.fillStyle = '#eaf6ff';
  g.font = `900 22px ${FONT}`;
  g.fillText('ROHWEDDER SLICER · 1928', 22, 34);
  g.font = `900 15px ${FONT}`;
  g.fillText('STEEL BLADES + INSTANT WAX WRAP', 22, 360);
  g.lineWidth = 6;
  g.strokeStyle = '#ffffff';
  g.strokeRect(4, 4, 504, 376);
  return tex(c);
}

function paintWaxWrapLabel() {
  const c = cv(512, 256), g = c.getContext('2d')!;
  g.fillStyle = '#fbf6e8';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#c8432a';
  g.fillRect(0, 24, 512, 54);
  g.fillRect(0, 178, 512, 54);
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.strokeRect(4, 4, 504, 248);
  g.fillStyle = '#241726';
  g.font = `900 42px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('KLEEN MAID', 256, 128);
  g.fillStyle = '#fbf3e0';
  g.font = `900 24px ${FONT}`;
  g.fillText('PRE-SLICED BREAD', 256, 51);
  g.fillText('FRESH WRAPPED', 256, 205);
  return tex(c);
}

type RMats = {
  floorTile: THREE.MeshToonMaterial;
  wall: THREE.MeshToonMaterial;
  wallS: THREE.MeshToonMaterial;
  tin: THREE.MeshToonMaterial;
  facade: THREE.MeshToonMaterial;
  bakWin: THREE.MeshToonMaterial;
  dayWin: THREE.MeshToonMaterial;
  nightWin: THREE.MeshToonMaterial;
  bakAwning: THREE.MeshToonMaterial;
  storeSign: THREE.MeshToonMaterial;
  indoorBakery: THREE.MeshToonMaterial;
  indoorWatch: THREE.MeshToonMaterial;
  wallChart: THREE.MeshToonMaterial;
  clock: THREE.MeshToonMaterial;
  regKeys: THREE.MeshToonMaterial;
  regTag: THREE.MeshBasicMaterial;
  burgundy: THREE.MeshToonMaterial;
  burgundyD: THREE.MeshToonMaterial;
  teal: THREE.MeshToonMaterial;
  crust: THREE.MeshToonMaterial;
  crustDark: THREE.MeshToonMaterial;
  crumb: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  chrome: THREE.MeshToonMaterial;
  steelBlade: THREE.MeshToonMaterial;
  cream: THREE.MeshToonMaterial;
  walnutPad: THREE.MeshToonMaterial;
  charred: THREE.MeshToonMaterial;
  emberGlow: THREE.MeshToonMaterial;
  waxPaper: THREE.MeshToonMaterial;
  waxLabel: THREE.MeshToonMaterial;
  heroPlaque: THREE.MeshToonMaterial;
  kioskPlaque: THREE.MeshToonMaterial;
  blueprint: THREE.MeshToonMaterial;
  charredBlueprint: THREE.MeshToonMaterial;
  peg: THREE.MeshToonMaterial;
  workWall: THREE.MeshToonMaterial;
  workFloor: THREE.MeshToonMaterial;
  ovenGlow: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    const tiles = drawTiles();
    tiles.repeat.set(6, 12);
    return {
      floorTile: toon({map: tiles, gradientMap: r}),
      wall: toon({map: drawWallpaper(4), gradientMap: r}),
      wallS: toon({map: drawWallpaper(8), gradientMap: r}),
      tin: toon({color: '#dfd4ba', gradientMap: r}),
      facade: toon({map: drawBrick('#a3472e', '#d9cbb2'), gradientMap: r}),
      bakWin: toon({map: paintBakeryWindow(), gradientMap: r}),
      dayWin: toon({map: drawDay(), gradientMap: r}),
      nightWin: toon({map: paintNightWin(), gradientMap: r}),
      bakAwning: toon({map: paintBakeryAwning(), gradientMap: r}),
      storeSign: toon({map: drawPlaque([['CHILLICOTHE BAKERY', 1.35, '#fbf3e0'], ['KLEEN MAID · 1928', 0.85, '#f6e7b4']], {w: 1024, h: 256, bg: '#8e2d26', border: '#241726'}), gradientMap: r}),
      indoorBakery: toon({map: drawPlaque([['CHILLICOTHE BAKERY', 1.2, '#f6e7b4'], ['FRESH WARM LOAVES', 0.85, '#fbf3e0']], {w: 512, h: 256, bg: '#8e2d26', border: '#241726'}), gradientMap: r}),
      indoorWatch: toon({map: drawPlaque([['ROHWEDDER SHOP', 1.2, '#f6e7b4'], ['WATCHMAKER & SLICER', 0.85, '#fbf3e0']], {w: 512, h: 256, bg: '#243e5c', border: '#241726'}), gradientMap: r}),
      wallChart: toon({map: drawPlaque([['FRESH BREAD', 1.15, '#c8432a'], ['10¢ A LOAF', 0.9, '#241726']], {w: 512, h: 512, bg: '#fbf3e0', border: '#241726', inner: '#8e2d26'}), gradientMap: r}),
      clock: toon({map: drawClock(), gradientMap: r}),
      regKeys: toon({map: drawRegister(), gradientMap: r}),
      regTag: new THREE.MeshBasicMaterial({map: drawTag()}),
      burgundy: toon({color: '#8e2d26', gradientMap: r}),
      burgundyD: toon({color: '#5a1b16', gradientMap: r}),
      teal: toon({color: '#225458', gradientMap: r}),
      crust: toon({color: '#d98a38', gradientMap: r}),
      crustDark: toon({color: '#9e581c', gradientMap: r}),
      crumb: toon({color: '#f5e2b8', gradientMap: r}),
      brass: toon({color: '#dca944', gradientMap: r}),
      chrome: toon({color: '#d4dce4', gradientMap: r}),
      steelBlade: toon({color: '#d8e2ec', emissive: '#1c242e', emissiveIntensity: 0.12, gradientMap: r}),
      cream: toon({color: '#d2c29e', gradientMap: r}),
      walnutPad: toon({color: '#4a2b1a', gradientMap: r}),
      charred: toon({color: '#2b2426', gradientMap: r}),
      emberGlow: toon({color: '#ff6a22', emissive: '#e83a10', emissiveIntensity: 0.6, gradientMap: r}),
      waxPaper: toon({color: '#e8ddc0', transparent: true, opacity: 0.72, gradientMap: r}),
      waxLabel: toon({map: paintWaxWrapLabel(), gradientMap: r}),
      heroPlaque: toon({map: drawPlaque([['ROHWEDDER 1928', 1.2, '#fbf3e0'], ['HAIRPIN LOAF', 0.85, '#f6e7b4']], {w: 512, h: 256, bg: '#8e2d26', border: '#241726'}), gradientMap: r}),
      kioskPlaque: toon({map: drawPlaque([['KLEEN MAID', 1.25, '#fbf3e0'], ['4 IN 5 SLICED', 0.85, '#f6e7b4']], {w: 512, h: 256, bg: '#8e2d26', border: '#241726'}), gradientMap: r}),
      blueprint: toon({map: paintSlicerBlueprint(), gradientMap: r}),
      charredBlueprint: toon({map: drawPlaque([['PROTOTYPE LOST', 1.15, '#ffaa44'], ['1917 FIRE', 0.9, '#fbf3e0']], {w: 512, h: 320, bg: '#2b2426', border: '#181416'}), gradientMap: r}),
      peg: toon({map: drawPegboard(), gradientMap: r}),
      workWall: toon({map: drawWood('#7d5636', {planks: 3, seed: 7}), gradientMap: r}),
      workFloor: toon({map: drawWood('#8a5f3b', {planks: 4, seed: 13}), gradientMap: r}),
      ovenGlow: toon({color: '#ff9a38', emissive: '#e85a18', emissiveIntensity: 0.45, gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// ---------- Bakery Shelves lined with golden loaves & flour tins ----------
const BakeryShelves: React.FC<{rm: RMats; base: Mats}> = ({rm, base}) => {
  const bays = [-9.4, -7.2, -5.0, -2.8];
  const shelfY = [0.45, 1.0, 1.55, 2.1];
  const itemMats = [rm.crust, rm.burgundy, rm.cream, rm.teal, rm.crustDark];
  return (
    <group>
      {[-3.62, 3.62].map((x, si) => (
        <group key={si}>
          <M m={base.wood} p={[x + (si === 0 ? -0.26 : 0.26), 1.25, -6.1]} s={[0.04, 2.45, 9.2]} />
          {shelfY.map((y, yi) => <M key={yi} m={base.woodD} p={[x, y, -6.1]} s={[0.56, 0.05, 9.2]} />)}
          {[-10.6, -8.3, -6.1, -3.9, -1.6].map((z, pi) => <M key={pi} m={base.woodD} p={[x, 1.25, z]} s={[0.56, 2.45, 0.07]} />)}
          {bays.map((bz, bi) =>
            shelfY.slice(0, 3).map((y, yi) =>
              [-0.6, -0.2, 0.2, 0.6].map((dz, di) => (
                <M
                  key={`${bi}-${yi}-${di}`}
                  m={itemMats[(bi + yi + di + si) % itemMats.length]}
                  g={yi % 2 === 0 ? sph : box}
                  p={[x, y + 0.11, bz + dz]}
                  s={yi % 2 === 0 ? [0.14, 0.1, 0.2] : [0.18, 0.16, 0.22]}
                />
              )),
            ),
          )}
        </group>
      ))}
    </group>
  );
};

// ---------- Hero Prop 1: Hairpin-Pinned Loaf on Walnut Plinth ([hook], [end]) ----------
const HairpinLoafHero: React.FC<{rm: RMats; p: V3; f: number; sc?: number; ry?: number}> = ({rm, p, f, sc = 1, ry = 0}) => {
  const pinLift = Math.max(0, Math.sin(f * 0.16)) * 0.07;
  return (
    <group position={p} scale={sc} rotation={[0, ry, 0]}>
      <M m={rm.walnutPad} p={[0, 0.2, 0]} s={[0.48, 0.38, 0.3]} />
      <M m={rm.heroPlaque} p={[0, 0.2, 0.155]} s={[0.34, 0.17, 0.01]} />
      {/* 5 golden bread slices lined up */}
      {[-0.14, -0.07, 0.0, 0.07, 0.14].map((x, i) => (
        <group key={i} position={[x, 0.46, 0]}>
          <M m={rm.crumb} p={[0, 0, 0]} s={[0.056, 0.12, 0.15]} />
          <M m={rm.crust} g={cyl} p={[0, 0.06, 0]} s={[0.075, 0.056, 0.075]} r={[0, 0, Math.PI / 2]} />
        </group>
      ))}
      {/* 3 gleaming U-shaped hairpins pinning the slices together */}
      {[-0.08, 0.0, 0.08].map((x, i) => (
        <group key={i} position={[x, 0.56 + (i === 1 ? pinLift : 0), i % 2 === 0 ? 0.03 : -0.03]}>
          <M m={rm.chrome} p={[0, 0.04, 0]} s={[0.08, 0.014, 0.014]} />
          <M m={rm.chrome} p={[-0.035, -0.015, 0]} s={[0.012, 0.1, 0.012]} />
          <M m={rm.chrome} p={[0.035, -0.015, 0]} s={[0.012, 0.1, 0.012]} />
        </group>
      ))}
    </group>
  );
};

// ---------- Hero Prop 2: Crushed Loaf + Dull Sawing Knife + Messy Crumbs ([problem]) ----------
const CrushedBreadTable: React.FC<{rm: RMats; base: Mats; p: V3; f: number}> = ({rm, base, p, f}) => {
  const saw = Math.sin(f * 0.28) * 0.07;
  return (
    <group position={p}>
      {/* Low oak cutting bench */}
      <M m={base.wood} p={[0, 0.28, 0]} s={[0.64, 0.06, 0.4]} />
      {[[-0.25, -0.14], [0.25, -0.14], [-0.25, 0.14], [0.25, 0.14]].map(([x, z], i) => (
        <M key={i} m={base.woodD} p={[x, 0.13, z]} s={[0.05, 0.26, 0.05]} />
      ))}
      {/* Squished lopsided bread wedges */}
      <M m={rm.crust} p={[-0.1, 0.36, 0]} s={[0.2, 0.09, 0.16]} r={[0, 0.1, -0.18]} />
      <M m={rm.crumb} p={[0.1, 0.35, 0.02]} s={[0.14, 0.075, 0.14]} r={[0.08, -0.2, 0.22]} />
      {/* Scattered bread crumbs */}
      {[[-0.22, 0.08], [0.22, -0.09], [0.02, 0.13], [-0.15, -0.12], [0.18, 0.1]].map(([cx, cz], i) => (
        <M key={i} m={rm.crumb} g={sph} p={[cx, 0.32, cz]} s={[0.025, 0.018, 0.025]} />
      ))}
      {/* Sawing dull bread knife rocking across the squished loaf */}
      <group position={[0.0, 0.44, saw]} rotation={[0.15, 0.3, 0]}>
        <M m={rm.chrome} p={[0, 0, -0.06]} s={[0.012, 0.045, 0.28]} />
        <M m={base.woodD} g={cyl} p={[0, 0.01, 0.13]} s={[0.022, 0.12, 0.022]} r={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};

// ---------- Hero Prop 3: Blueprint Easel ([mock]) ----------
const SlicerEasel: React.FC<{rm: RMats; base: Mats; p: V3}> = ({rm, base, p}) => (
  <group position={p} rotation={[0, 0.15, 0]}>
    <M m={base.woodD} p={[-0.22, 0.34, 0.06]} s={[0.04, 0.7, 0.04]} r={[0.16, 0, -0.18]} />
    <M m={base.woodD} p={[0.22, 0.34, 0.06]} s={[0.04, 0.7, 0.04]} r={[0.16, 0, 0.18]} />
    <M m={base.woodD} p={[0, 0.34, -0.16]} s={[0.04, 0.7, 0.04]} r={[-0.28, 0, 0]} />
    <M m={base.wood} p={[0, 0.48, 0.03]} s={[0.56, 0.42, 0.03]} r={[-0.18, 0, 0]} />
    <M m={rm.blueprint} g={plane} p={[0, 0.48, 0.05]} s={[0.5, 0.36, 1]} r={[-0.18, 0, 0]} sh={false} />
  </group>
);

// ---------- Hero Prop 4: 1917 Factory Fire Charred Remains ([worse]) ----------
const CharredFireCrate: React.FC<{rm: RMats; p: V3; f: number}> = ({rm, p, f}) => {
  const flicker = 0.75 + 0.35 * Math.sin(f * 0.42);
  return (
    <group position={p}>
      <M m={rm.charred} p={[0, 0.22, 0]} s={[0.58, 0.44, 0.45]} />
      <M m={rm.charredBlueprint} p={[0, 0.26, 0.23]} s={[0.42, 0.26, 0.01]} />
      {/* Bent scorched steel frame & pulsing fire embers */}
      <M m={rm.charred} p={[-0.12, 0.54, 0]} s={[0.04, 0.22, 0.04]} r={[0.2, 0, 0.35]} />
      <M m={rm.charred} p={[0.14, 0.52, -0.04]} s={[0.04, 0.2, 0.04]} r={[-0.25, 0, -0.25]} />
      <M m={rm.emberGlow} g={sph} p={[0, 0.47, 0.02]} s={[0.12 * flicker, 0.06 * flicker, 0.1 * flicker]} sh={false} />
      <M m={rm.emberGlow} g={sph} p={[0.12, 0.56 + (f % 15) * 0.012, 0.05]} s={[0.032, 0.045, 0.032]} sh={false} />
    </group>
  );
};

// ---------- Hero Prop 5: Oscillating Watch-Steel Blades + Wax-Paper Wrapper ([turn], [build], [deal]) ----------
const WaxWrapSlicerCutaway: React.FC<{rm: RMats; base: Mats; p: V3; f: number; demoOven?: boolean}> = ({rm, base, p, f, demoOven = false}) => {
  const cyc = 0.5 + 0.5 * Math.sin(f * 0.24);
  const bladeY = 0.22 + cyc * 0.08;
  const wrapCover = Math.min(1, 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(f * 0.12)));
  return (
    <group position={p}>
      <M m={rm.walnutPad} p={[0, 0.02, 0]} s={[0.66, 0.04, 0.42]} />
      {/* Painted teal industrial gantry arch (reads clearly in both dark workshop and warm indoor table) */}
      <M m={rm.teal} p={[-0.22, 0.19, 0]} s={[0.045, 0.32, 0.26]} />
      <M m={rm.teal} p={[0.06, 0.19, 0]} s={[0.045, 0.32, 0.26]} />
      <M m={rm.teal} p={[-0.08, 0.35, 0]} s={[0.34, 0.045, 0.26]} />
      {/* Brass top finials */}
      <M m={rm.brass} g={cyl} p={[-0.22, 0.385, 0]} s={[0.028, 0.03, 0.028]} />
      <M m={rm.brass} g={cyl} p={[0.06, 0.385, 0]} s={[0.028, 0.03, 0.028]} />
      {/* 5 gleaming steel watch-blades oscillating rhythmically */}
      {[-0.16, -0.12, -0.08, -0.04, 0.0].map((bx, i) => (
        <M
          key={i}
          m={rm.steelBlade}
          p={[bx, bladeY + (i % 2 === 0 ? 0.015 : -0.015), 0]}
          s={[0.008, 0.18, 0.18]}
        />
      ))}
      {/* Golden sliced loaf passing into translucent wax-paper wrapper */}
      <M m={rm.crust} p={[-0.08, 0.1, 0]} s={[0.26, 0.12, 0.14]} />
      <M m={rm.waxPaper} p={[0.12, 0.105, 0]} s={[0.22 * wrapCover, 0.14, 0.165]} />
      <M m={rm.burgundy} p={[0.12, 0.105, 0.084]} s={[0.18 * wrapCover, 0.035, 0.005]} sh={false} />
      {/* Wax-paper supply spool (non-blooming warm cream + red band) */}
      <M m={rm.cream} g={cyl} p={[0.18, 0.29, 0]} s={[0.052, 0.2, 0.052]} r={[Math.PI / 2, 0, 0]} />
      <M m={rm.burgundy} g={cyl} p={[0.18, 0.29, 0]} s={[0.054, 0.05, 0.054]} r={[Math.PI / 2, 0, 0]} />
      <M m={rm.brass} g={cyl} p={[0.18, 0.29, 0]} s={[0.024, 0.23, 0.024]} r={[Math.PI / 2, 0, 0]} />
      {demoOven && (
        <group position={[0.42, 0.02, 0]}>
          <M m={rm.waxLabel} p={[0, 0.08, 0]} s={[0.22, 0.12, 0.14]} />
          <M m={rm.ovenGlow} p={[0, 0.19, 0]} s={[0.16, 0.07, 0.1]} sh={false} />
        </group>
      )}
    </group>
  );
};

// ---------- Hero Prop 6: Wrapped Kleen Maid Sliced Loaf ([end]) ----------
const KleenMaidLoaf: React.FC<{rm: RMats; p: V3; ry?: number}> = ({rm, p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <M m={rm.walnutPad} p={[0, 0.16, 0]} s={[0.36, 0.3, 0.26]} />
    <M m={rm.crust} p={[0, 0.38, 0]} s={[0.28, 0.14, 0.16]} />
    <M m={rm.waxLabel} p={[0, 0.385, 0]} s={[0.29, 0.15, 0.17]} />
  </group>
);

// ---------- Hero Prop 7: Golden-Hour Sidewalk Sliced Bread Kiosk ([spread]) ----------
const SlicedBreadKiosk: React.FC<{rm: RMats; base: Mats; p: V3; f: number}> = ({rm, base, p, f}) => {
  const spin = Math.sin(f * 0.12) * 0.18;
  return (
    <group position={p}>
      <M m={base.stone} p={[0, 0.05, 0]} s={[0.66, 0.1, 0.5]} />
      <M m={rm.burgundy} p={[0, 0.65, 0]} s={[0.46, 1.15, 0.36]} />
      <M m={rm.burgundyD} p={[0, 1.25, 0]} s={[0.52, 0.08, 0.42]} />
      <M m={rm.kioskPlaque} g={plane} p={[0, 0.72, 0.185]} s={[0.42, 0.22, 1]} sh={false} />
      <group position={[0, 1.4, 0]} rotation={[0, spin, 0]}>
        <M m={rm.crust} p={[0, 0, 0]} s={[0.36, 0.18, 0.2]} />
        <M m={rm.waxLabel} p={[0, 0.01, 0]} s={[0.37, 0.19, 0.21]} />
      </group>
    </group>
  );
};

const Pendant: React.FC<{rm: RMats; base: Mats; p: V3}> = ({rm, base, p}) => (
  <group position={p}>
    <M m={base.iron} g={cyl} p={[0, 0.35, 0]} s={[0.01, 0.7, 0.01]} sh={false} rc={false} />
    <M m={rm.burgundy} g={cone} p={[0, 0.08, 0]} s={[0.42, 0.18, 0.42]} sh={false} rc={false} />
    <M m={base.lamp} g={sph} p={[0, -0.03, 0]} s={[0.07, 0.07, 0.07]} sh={false} rc={false} />
  </group>
);

// ---------- Complete Chillicothe Bakery + Night Workshop Set ----------
const BakerySet: React.FC<{rm: RMats; base: Mats; inWorkshop: boolean}> = ({rm, base, inWorkshop}) => {
  const pend: V3[] = [[0, 3.05, -8.2], [0, 3.05, -4.5], [0, 3.15, -1.5]];
  return (
    <group>
      <M m={rm.floorTile} g={plane} p={[0, 0, -4]} s={[8.2, 16.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.wall} p={[0, 1.85, -12.0]} s={[8.2, 3.7, 0.12]} />
      <M m={rm.wallS} p={[-4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={rm.wallS} p={[4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={rm.wall} p={[-2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={rm.wall} p={[2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={rm.wall} p={[0, 3.15, 4.0]} s={[2.5, 1.1, 0.12]} />
      <M m={rm.tin} g={plane} p={[0, 3.68, -4]} s={[8.2, 16.2, 1]} r={[Math.PI / 2, 0, 0]} sh={false} rc={false} />
      <M m={base.roof} p={[0, 3.8, -4]} s={[8.3, 0.2, 16.4]} sh={false} />
      {[-10, -7, -4, -1, 2].map((z) => (
        <M key={z} m={base.woodD} p={[0, 3.55, z]} s={[8.0, 0.18, 0.22]} sh={false} rc={false} />
      ))}
      {pend.map((p, i) => <Pendant key={i} rm={rm} base={base} p={p} />)}

      <BakeryShelves rm={rm} base={base} />
      <M m={rm.wallChart} p={[-1.6, 2.1, -11.92]} s={[0.9, 1.1, 0.04]} sh={false} />
      <M m={rm.clock} g={circ} p={[2.4, 2.2, -11.92]} s={[0.32, 0.32, 1]} sh={false} rc={false} />
      <M m={inWorkshop ? rm.indoorWatch : rm.indoorBakery} p={[0, 2.5, -11.92]} s={[1.45, 0.68, 0.04]} sh={false} />

      <group position={[2.52, 0, -4.45]}>
        <M m={base.woodD} p={[0, 0.22, 0]} s={[0.62, 0.44, 2.3]} />
        <M m={rm.burgundy} p={[0, 0.48, 0]} s={[0.66, 0.1, 2.34]} />
      </group>

      <group position={[-2.5, 0, 1.6]}>
        <M m={base.counter} p={[0, 0.45, 0]} s={[1.6, 0.9, 0.72]} />
        <M m={base.counterTop} p={[0, 0.94, 0]} s={[1.7, 0.08, 0.82]} />
        <M m={rm.brass} p={[-0.2, 1.08, 0]} s={[0.45, 0.22, 0.38]} />
        <M m={rm.regKeys} g={plane} p={[-0.2, 1.22, 0.12]} s={[0.4, 0.14, 1]} r={[-0.5, 0, 0]} sh={false} />
        <M m={rm.regTag} g={plane} p={[-0.2, 1.32, 0.02]} s={[0.26, 0.1, 1]} sh={false} />
      </group>

      {/* Oak demonstration table [deal] */}
      <group position={[0.35, 0, -8.2]}>
        <M m={base.wood} p={[0, 0.72, 0]} s={[1.42, 0.07, 0.84]} />
        {[[-0.6, -0.34], [0.6, -0.34], [-0.6, 0.34], [0.6, 0.34]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.35, z]} s={[0.08, 0.7, 0.08]} />
        ))}
      </group>

      {[-2.4, 2.4].map((x) => (
        <group key={x}>
          <M m={rm.dayWin} g={plane} p={[x, 1.55, 3.93]} r={[0, Math.PI, 0]} s={[1.9, 1.5, 1]} sh={false} rc={false} />
          <M m={rm.bakWin} g={plane} p={[x, 1.55, 4.19]} s={[1.9, 1.55, 1]} sh={false} rc={false} />
          <M m={rm.burgundyD} p={[x, 0.74, 4.21]} s={[2.0, 0.08, 0.12]} />
          <M m={rm.burgundyD} p={[x, 2.36, 4.21]} s={[2.0, 0.08, 0.12]} />
        </group>
      ))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.24, 0, 4.08]} rotation={[0, sx * -1.54, 0]}>
          <M m={rm.burgundyD} p={[-sx * 0.55, 1.3, 0]} s={[1.1, 2.6, 0.06]} />
          <M m={base.glass} g={plane} p={[-sx * 0.55, 1.48, 0.04]} s={[0.88, 1.55, 1]} sh={false} rc={false} />
        </group>
      ))}

      {[-1, 1].map((sx) => (
        <group key={'f' + sx}>
          <M m={rm.facade} p={[sx * 2.65, 2.3, 4.12]} s={[2.9, 4.6, 0.12]} />
          <M m={rm.burgundy} p={[sx * 2.65, 0.3, 4.21]} s={[2.9, 0.6, 0.1]} />
        </group>
      ))}
      <M m={rm.facade} p={[0, 3.6, 4.12]} s={[2.4, 2.0, 0.12]} />
      <M m={base.stone} p={[-3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[0, 4.55, 4.26]} s={[8.4, 0.28, 0.34]} />
      <M m={base.iron} p={[0, 3.68, 4.2]} s={[3.85, 1.0, 0.05]} />
      <M m={rm.storeSign} p={[0, 3.68, 4.24]} s={[3.65, 0.88, 0.04]} />
      <M m={rm.bakAwning} g={plane} p={[0, 2.75, 4.72]} s={[8.1, 1.05, 1]} r={[-0.95, 0, 0]} />
      <M m={rm.cream} g={plane} p={[0, 2.32, 5.18]} s={[8.1, 0.24, 1]} sh={false} />

      {/* Midnight Watchmaker Workshop (x = 10..14, z = -1.5..4.0) */}
      <M m={rm.workFloor} g={plane} p={[12, 0, 1.2]} s={[4.2, 5.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.workWall} p={[12, 1.6, -1.5]} s={[4.2, 3.2, 0.1]} />
      <M m={rm.workWall} p={[9.95, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={rm.workWall} p={[14.05, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={rm.nightWin} g={plane} p={[11.45, 2.0, -1.43]} s={[1.15, 1.05, 1]} sh={false} rc={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[1.25, 0.06, 0.05]} sh={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[0.06, 1.15, 0.05]} sh={false} />
      <M m={rm.peg} g={plane} p={[12.95, 1.85, -1.43]} s={[1.6, 1.0, 1]} sh={false} />
      <M m={rm.indoorWatch} p={[12.95, 2.6, -1.43]} s={[1.1, 0.45, 0.03]} sh={false} />
      <group position={[11.4, 0, -1.05]}>
        <M m={base.wood} p={[0, 0.86, 0]} s={[2.3, 0.06, 0.7]} />
        {[[-1.05, -0.28], [1.05, -0.28], [-1.05, 0.28], [1.05, 0.28]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.42, z]} s={[0.08, 0.84, 0.08]} />
        ))}
        <M m={rm.blueprint} g={plane} p={[-0.2, 0.9, 0.04]} s={[0.62, 0.46, 1]} r={[-Math.PI / 2, 0, 0.08]} sh={false} />
        <M m={base.woodD} p={[0.22, 0.98, -0.12]} s={[0.56, 0.03, 0.4]} r={[0.62, 0, 0]} />
        <M m={rm.blueprint} g={plane} p={[0.22, 1.0, -0.1]} s={[0.52, 0.36, 1]} r={[-0.95, 0, 0]} sh={false} />
        <M m={base.iron} g={cyl} p={[-0.85, 0.92, -0.18]} s={[0.1, 0.04, 0.1]} />
        <M m={base.iron} g={cyl} p={[-0.85, 1.16, -0.18]} s={[0.015, 0.46, 0.015]} />
        <M m={rm.teal} g={cone} p={[-0.74, 1.34, -0.14]} s={[0.24, 0.14, 0.24]} r={[0.3, 0, -0.5]} sh={false} />
        <M m={base.lamp} g={sph} p={[-0.72, 1.29, -0.12]} s={[0.05, 0.05, 0.05]} sh={false} rc={false} />
      </group>
      <group position={[13.3, 0, -1.12]}>
        {[0.1, 0.7, 1.3].map((y) => <M key={y} m={base.woodD} p={[0, y, 0]} s={[1.05, 0.04, 0.5]} />)}
        <M m={base.woodD} p={[-0.5, 0.75, 0]} s={[0.05, 1.5, 0.5]} />
        <M m={base.woodD} p={[0.5, 0.75, 0]} s={[0.05, 1.5, 0.5]} />
      </group>
    </group>
  );
};

// ---------- Dynamic story props driven by frame ----------
type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const sh = shotAt(f);
  const {rm, base} = d;
  const inWorkshop = sh.name === 'turn' || sh.name === 'build';
  return (
    <>
      <BakerySet rm={rm} base={base} inWorkshop={inWorkshop} />
      <Town tod={tod} />
      <StreetClock hours={st.clock} />
      {st.cars.map((c, i) => <Car key={i} c={c} />)}

      {sh.name === 'hook' && <HairpinLoafHero rm={rm} p={[0, 0.01, -4.1]} f={f} sc={1.08} />}
      {sh.name === 'end' && (
        <>
          <KleenMaidLoaf rm={rm} p={[0.22, 0.01, -4.1]} ry={0.14} />
          <HairpinLoafHero rm={rm} p={[-0.22, 0.01, -4.15]} f={f} sc={0.82} ry={-0.12} />
        </>
      )}
      {sh.name === 'problem' && <CrushedBreadTable rm={rm} base={base} p={[0, 0.01, -4.15]} f={f} />}
      {sh.name === 'mock' && <SlicerEasel rm={rm} base={base} p={[0, 0.01, -4.1]} />}
      {sh.name === 'worse' && <CharredFireCrate rm={rm} p={[-21.55, 0, 5.05]} f={f} />}
      {(sh.name === 'turn' || sh.name === 'build') && (
        <WaxWrapSlicerCutaway rm={rm} base={base} p={[12.15, 0.89, -0.98]} f={f} />
      )}
      {sh.name === 'deal' && <WaxWrapSlicerCutaway rm={rm} base={base} p={[0.35, 0.755, -8.2]} f={f} demoOven />}
      {sh.name === 'spread' && <SlicedBreadKiosk rm={rm} base={base} p={[4.55, 0, 5.95]} f={f} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
