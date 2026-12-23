// Set, props & textures for 05_hubbell:
//   - Hubbell Hardware & Parlor Showroom (x = -4.1..4.1, z = -12..4.12) with navy-striped awning & shelves
//   - Bridgeport Night Machine Workshop (x = 10..14, z = -1.5..4.0) with pull-chain pendant & blueprint lathe bench
//   - Downtown Street (Town, Cars, FIVE & DIME at -25.4..-20)
//   - Hero Props: SeparablePlugHero, CeilingSocketTrap, HubbellSketchEasel, PullChainPendant, SeparablePlugCutaway, ApplianceDemoSet, HubbellWallDisplay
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
  voice: '05_hubbell/voice.wav',
  bed: '05_hubbell/bed.wav',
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

function paintHardwareWindow() {
  const c = cv(256, 208), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 208);
  gr.addColorStop(0, '#1e3554');
  gr.addColorStop(1, '#101d30');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 208);
  g.fillStyle = '#264368';
  g.fillRect(0, 148, 256, 60);
  g.fillStyle = '#f2e3c0';
  g.fillRect(0, 142, 256, 8);
  // Display lamps, spools, and plug tins
  const cols = ['#dca944', '#c8432a', '#d7e2ec', '#e89634'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = cols[i];
    g.fillRect(28 + i * 54, 96, 34, 44);
    g.lineWidth = 3;
    g.strokeStyle = INK;
    g.strokeRect(28 + i * 54, 96, 34, 44);
  }
  g.fillStyle = '#fbf3e0';
  g.font = `900 18px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('HUBBELL HARDWARE', 128, 28);
  g.font = `900 13px ${FONT}`;
  g.fillText('SOCKETS · IRONS · BRIDGEPORT', 128, 48);
  return tex(c);
}

function paintNavyAwning() {
  const c = cv(512, 128), g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 === 0 ? '#243e5c' : '#fbf3e0';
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
  gr.addColorStop(0, '#0f1c36');
  gr.addColorStop(1, '#263d66');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#f8e6a8';
  g.beginPath();
  g.arc(185, 62, 22, 0, 7);
  g.fill();
  g.fillStyle = '#152440';
  g.beginPath();
  g.arc(194, 56, 19, 0, 7);
  g.fill();
  // Factory roofline silhouette
  g.fillStyle = '#0c1528';
  g.fillRect(0, 178, 256, 78);
  g.fillRect(34, 134, 48, 44);
  g.fillRect(156, 146, 62, 32);
  return tex(c);
}

function paintPlugBlueprint() {
  const c = cv(512, 384), g = c.getContext('2d')!;
  g.fillStyle = '#1a4980';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(220,242,255,0.22)';
  g.lineWidth = 1.5;
  for (let x = 24; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 24; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#ffffff';
  g.lineWidth = 5;
  // Upper separable two-prong cap + two blades
  g.strokeRect(198, 72, 116, 68);
  g.strokeRect(222, 140, 18, 52);
  g.strokeRect(272, 140, 18, 52);
  // Lower fixed Edison screw socket base
  g.strokeRect(190, 224, 132, 92);
  g.fillStyle = '#eaf6ff';
  g.font = `900 22px ${FONT}`;
  g.fillText('HUBBELL SEPARABLE PLUG · 1904', 22, 34);
  g.font = `900 15px ${FONT}`;
  g.fillText('PAT. #774,250 · TWIN BRASS BLADES', 22, 360);
  g.lineWidth = 6;
  g.strokeRect(4, 4, 504, 376);
  return tex(c);
}

function paintOutletFace() {
  const c = cv(256, 384), g = c.getContext('2d')!;
  g.fillStyle = '#f2e8d2';
  g.fillRect(0, 0, 256, 384);
  g.lineWidth = 8;
  g.strokeStyle = INK;
  g.strokeRect(8, 8, 240, 368);
  for (const cy of [128, 256]) {
    g.fillStyle = '#fbf3e0';
    g.beginPath();
    g.arc(128, cy, 46, 0, 7);
    g.fill();
    g.lineWidth = 5;
    g.stroke();
    // Twin vertical flat prong slots
    g.fillStyle = '#18181f';
    g.fillRect(102, cy - 16, 12, 32);
    g.fillRect(142, cy - 16, 12, 32);
  }
  return tex(c);
}

type HMats = {
  floorTile: THREE.MeshToonMaterial;
  wall: THREE.MeshToonMaterial;
  wallS: THREE.MeshToonMaterial;
  tin: THREE.MeshToonMaterial;
  facade: THREE.MeshToonMaterial;
  hardWin: THREE.MeshToonMaterial;
  dayWin: THREE.MeshToonMaterial;
  nightWin: THREE.MeshToonMaterial;
  navyAwning: THREE.MeshToonMaterial;
  storeSign: THREE.MeshToonMaterial;
  indoorHubbell: THREE.MeshToonMaterial;
  indoorParlor: THREE.MeshToonMaterial;
  wallChart: THREE.MeshToonMaterial;
  clock: THREE.MeshToonMaterial;
  regKeys: THREE.MeshToonMaterial;
  regTag: THREE.MeshToonMaterial;
  navy: THREE.MeshToonMaterial;
  navyD: THREE.MeshToonMaterial;
  crimson: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  copper: THREE.MeshToonMaterial;
  chrome: THREE.MeshToonMaterial;
  ebonite: THREE.MeshToonMaterial;
  porcelain: THREE.MeshToonMaterial;
  cream: THREE.MeshToonMaterial;
  cordDark: THREE.MeshToonMaterial;
  sparkCyan: THREE.MeshToonMaterial;
  bulbWarmOff: THREE.MeshToonMaterial;
  bulbWarmOn: THREE.MeshToonMaterial;
  glassSoft: THREE.MeshToonMaterial;
  walnutPad: THREE.MeshToonMaterial;
  plugPlaque: THREE.MeshToonMaterial;
  outletPlate: THREE.MeshToonMaterial;
  blueprint: THREE.MeshToonMaterial;
  peg: THREE.MeshToonMaterial;
  workWall: THREE.MeshToonMaterial;
  workFloor: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; hm: HMats};

export function useSetData(): SetData {
  const base = useMats();
  const hm = useMemo<HMats>(() => {
    const r = ramp;
    const tiles = drawTiles();
    tiles.repeat.set(6, 12);
    return {
      floorTile: toon({map: tiles, gradientMap: r}),
      wall: toon({map: drawWallpaper(4), gradientMap: r}),
      wallS: toon({map: drawWallpaper(8), gradientMap: r}),
      tin: toon({color: '#dfd4ba', gradientMap: r}),
      facade: toon({map: drawBrick('#a3472e', '#d9cbb2'), gradientMap: r}),
      hardWin: toon({map: paintHardwareWindow(), gradientMap: r}),
      dayWin: toon({map: drawDay(), gradientMap: r}),
      nightWin: toon({map: paintNightWin(), gradientMap: r}),
      navyAwning: toon({map: paintNavyAwning(), gradientMap: r}),
      storeSign: toon({map: drawPlaque([['HUBBELL HARDWARE', 1.35, '#fbf3e0'], ['BRIDGEPORT · 1904', 0.8, '#f6e7b4']], {w: 1024, h: 256, bg: '#243e5c', border: '#241726'}), gradientMap: r}),
      indoorHubbell: toon({map: drawPlaque([['HUBBELL ELECTRIC', 1.2, '#f6e7b4'], ['BRIDGEPORT · 1904', 0.85, '#fbf3e0']], {w: 512, h: 256, bg: '#243e5c', border: '#241726'}), gradientMap: r}),
      indoorParlor: toon({map: drawPlaque([['BRIDGEPORT PARLOR', 1.15, '#fbf3e0'], ['CEILING SOCKETS ONLY', 0.8, '#f6e7b4']], {w: 512, h: 256, bg: '#6e3226', border: '#241726'}), gradientMap: r}),
      wallChart: toon({map: drawPlaque([['110 VOLTS', 1.15, '#c8432a'], ['SEPARABLE PLUG', 0.82, '#241726']], {w: 512, h: 512, bg: '#fbf3e0', border: '#241726', inner: '#243e5c'}), gradientMap: r}),
      clock: toon({map: drawClock(), gradientMap: r}),
      regKeys: toon({map: drawRegister(), gradientMap: r}),
      regTag: toon({map: drawTag(), gradientMap: r}),
      navy: toon({color: '#243e5c', gradientMap: r}),
      navyD: toon({color: '#17293f', gradientMap: r}),
      crimson: toon({color: '#c8432a', gradientMap: r}),
      brass: toon({color: '#dca944', gradientMap: r}),
      copper: toon({color: '#c96f3b', gradientMap: r}),
      chrome: toon({color: '#ced6de', gradientMap: r}),
      ebonite: toon({color: '#111116', gradientMap: r}),
      porcelain: toon({color: '#ebe4d3', gradientMap: r}),
      cream: toon({color: '#f7f1e3', gradientMap: r}),
      cordDark: toon({color: '#30292d', gradientMap: r}),
      sparkCyan: toon({color: '#46d8ff', emissive: '#1ea7e0', emissiveIntensity: 0.45, gradientMap: r}),
      bulbWarmOff: toon({color: '#8f7d64', gradientMap: r}),
      bulbWarmOn: toon({color: '#ffcf5c', emissive: '#e69422', emissiveIntensity: 0.42, gradientMap: r}),
      glassSoft: toon({color: '#7ab2cf', transparent: true, opacity: 0.25, gradientMap: r}),
      walnutPad: toon({color: '#3c2214', gradientMap: r}),
      plugPlaque: toon({map: drawPlaque([['HUBBELL 1904', 1.2, '#fbf3e0'], ['TWO-PRONG PLUG', 0.85, '#f6e7b4']], {w: 512, h: 256, bg: '#243e5c', border: '#241726'}), gradientMap: r}),
      outletPlate: toon({map: paintOutletFace(), gradientMap: r}),
      blueprint: toon({map: paintPlugBlueprint(), gradientMap: r}),
      peg: toon({map: drawPegboard(), gradientMap: r}),
      workWall: toon({map: drawWood('#7d5636', {planks: 3, seed: 7}), gradientMap: r}),
      workFloor: toon({map: drawWood('#8a5f3b', {planks: 4, seed: 13}), gradientMap: r}),
    };
  }, []);
  return {base, hm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// ---------- Electric Spark Burst helper ----------
const SparkBurst: React.FC<{hm: HMats; p: V3; f: number; sc?: number}> = ({hm, p, f, sc = 1}) => {
  const pulse = 0.65 + 0.45 * Math.abs(Math.sin(f * 0.48));
  const rot = (f * 0.35) % (Math.PI * 2);
  return (
    <group position={p} scale={sc * pulse} rotation={[0, rot, rot * 0.7]}>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((a, i) => (
        <M key={i} m={hm.sparkCyan} p={[0, 0, 0]} s={[0.024, 0.22, 0.024]} r={[0, 0, a]} sh={false} rc={false} />
      ))}
    </group>
  );
};

// ---------- Vintage Flatiron Prop ----------
const VintageFlatiron: React.FC<{hm: HMats; base: Mats; p: V3; sc?: number; ry?: number}> = ({hm, base, p, sc = 1, ry = 0}) => (
  <group position={p} scale={sc} rotation={[0, ry, 0]}>
    <M m={hm.chrome} p={[0, 0.035, 0]} s={[0.16, 0.045, 0.24]} />
    <M m={hm.chrome} p={[0, 0.035, 0.14]} s={[0.09, 0.045, 0.08]} r={[0, Math.PI / 4, 0]} />
    <M m={base.iron} p={[0, 0.085, -0.04]} s={[0.03, 0.08, 0.03]} />
    <M m={base.iron} p={[0, 0.085, 0.06]} s={[0.03, 0.08, 0.03]} />
    <M m={base.woodD} g={cyl} p={[0, 0.14, 0.01]} s={[0.02, 0.16, 0.02]} r={[Math.PI / 2, 0, 0]} />
  </group>
);

// ---------- Hardware store shelves with bulb cartons, switches, tools ----------
const HardwareShelves: React.FC<{hm: HMats; base: Mats}> = ({hm, base}) => {
  const bays = [-9.4, -7.2, -5.0, -2.8];
  const shelfY = [0.45, 1.0, 1.55, 2.1];
  const cartonMats = [hm.navy, hm.crimson, hm.brass, hm.porcelain, hm.copper];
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
                  m={cartonMats[(bi + yi + di + si) % cartonMats.length]}
                  p={[x, y + 0.13, bz + dz]}
                  s={[0.18, 0.2, 0.2]}
                />
              )),
            ),
          )}
        </group>
      ))}
    </group>
  );
};

// ---------- Hero Prop 1: Animated Two-Prong Separable Plug & Socket Box ([hook], [end]) ----------
const SeparablePlugHero: React.FC<{hm: HMats; p: V3; f: number; sc?: number; ry?: number}> = ({hm, p, f, sc = 1, ry = 0}) => {
  const cyc = 0.5 + 0.5 * Math.sin(f * 0.16);
  const gap = cyc < 0.45 ? (1 - cyc / 0.45) * 0.12 : 0; // holds firmly snapped together half the cycle!
  const lit = gap < 0.015;
  return (
    <group position={p} scale={sc} rotation={[0, ry, 0]}>
      {/* Dark navy oak display box */}
      <M m={hm.walnutPad} p={[0, 0.22, 0]} s={[0.42, 0.42, 0.3]} />
      <M m={hm.plugPlaque} p={[0, 0.23, 0.155]} s={[0.32, 0.16, 0.01]} />
      {/* Porcelain fixed socket receptacle top + bronze Edison collar */}
      <M m={hm.brass} g={cyl} p={[-0.04, 0.45, 0]} s={[0.1, 0.04, 0.1]} />
      <M m={hm.porcelain} g={cyl} p={[-0.04, 0.485, 0]} s={[0.09, 0.04, 0.09]} />
      {/* Dark twin slot openings */}
      <M m={hm.ebonite} p={[-0.075, 0.506, 0]} s={[0.018, 0.008, 0.042]} />
      <M m={hm.ebonite} p={[-0.005, 0.506, 0]} s={[0.018, 0.008, 0.042]} />
      {/* Animated separable cap with TWO GLEAMING BRASS PRONG BLADES snapping cleanly in/out */}
      <group position={[-0.04, 0.56 + gap, 0]}>
        <M m={hm.ebonite} g={cyl} p={[0, 0.04, 0]} s={[0.075, 0.07, 0.075]} />
        <M m={hm.brass} g={cyl} p={[0, 0.085, 0]} s={[0.032, 0.035, 0.032]} />
        <M m={hm.brass} p={[-0.035, -0.025, 0]} s={[0.014, 0.065, 0.032]} />
        <M m={hm.brass} p={[0.035, -0.025, 0]} s={[0.014, 0.065, 0.032]} />
        <M m={hm.cordDark} g={cyl} p={[0.06, 0.12, 0]} s={[0.012, 0.1, 0.012]} r={[0, 0, -0.5]} />
      </group>
      {/* Test pilot bulb turning warm amber when prongs snap home */}
      <M m={hm.brass} g={cyl} p={[0.13, 0.46, 0.02]} s={[0.038, 0.06, 0.038]} />
      <M m={lit ? hm.bulbWarmOn : hm.bulbWarmOff} g={sph} p={[0.13, 0.54, 0.02]} s={[0.055, 0.07, 0.055]} sh={false} />
    </group>
  );
};

// ---------- Hero Prop 2: Ceiling Bulb Cord Trap + Parlor Ironing Stand ([problem]) ----------
const CeilingSocketTrap: React.FC<{hm: HMats; base: Mats; p: V3; f: number}> = ({hm, base, p, f}) => (
  <group position={p}>
    {/* Low ironing table & vintage flatiron */}
    <M m={base.wood} p={[0, 0.62, 0]} s={[0.72, 0.05, 0.36]} />
    <M m={base.woodD} p={[-0.26, 0.31, 0]} s={[0.05, 0.62, 0.3]} />
    <M m={base.woodD} p={[0.26, 0.31, 0]} s={[0.05, 0.62, 0.3]} />
    <VintageFlatiron hm={hm} base={base} p={[0, 0.65, 0]} sc={1.25} ry={0.35} />
    {/* Tall braided wire snake running UP into ceiling pendant bulb */}
    <M m={hm.cordDark} g={cyl} p={[-0.02, 1.25, 0]} s={[0.018, 1.15, 0.018]} r={[0, 0, 0.05]} />
    <M m={hm.cordDark} g={cyl} p={[0.02, 1.98, 0]} s={[0.018, 0.85, 0.018]} r={[0, 0, -0.06]} />
    <M m={hm.cordDark} g={cyl} p={[0, 2.95, 0]} s={[0.014, 1.25, 0.014]} />
    {/* Overhead brass ceiling socket throwing blue sparks */}
    <M m={hm.brass} g={cyl} p={[0, 2.34, 0]} s={[0.06, 0.14, 0.06]} />
    <M m={hm.bulbWarmOn} g={sph} p={[0, 2.21, 0]} s={[0.075, 0.095, 0.075]} sh={false} />
    <SparkBurst hm={hm} p={[0.04, 2.38, 0.05]} f={f} sc={1.15} />
    <SparkBurst hm={hm} p={[0.02, 1.48, 0.04]} f={f + 7} sc={0.85} />
  </group>
);

// ---------- Hero Prop 3: Patent Blueprint Easel ([mock]) ----------
const HubbellSketchEasel: React.FC<{hm: HMats; base: Mats; p: V3}> = ({hm, base, p}) => (
  <group position={p} rotation={[0, 0.15, 0]}>
    <M m={base.woodD} p={[-0.22, 0.34, 0.06]} s={[0.04, 0.7, 0.04]} r={[0.16, 0, -0.18]} />
    <M m={base.woodD} p={[0.22, 0.34, 0.06]} s={[0.04, 0.7, 0.04]} r={[0.16, 0, 0.18]} />
    <M m={base.woodD} p={[0, 0.34, -0.16]} s={[0.04, 0.7, 0.04]} r={[-0.28, 0, 0]} />
    <M m={base.wood} p={[0, 0.48, 0.03]} s={[0.56, 0.42, 0.03]} r={[-0.18, 0, 0]} />
    <M m={hm.blueprint} g={plane} p={[0, 0.48, 0.05]} s={[0.5, 0.36, 1]} r={[-0.18, 0, 0]} sh={false} />
  </group>
);

// ---------- Hero Prop 4: Pull-Chain Lamp Socket + Sparkling Brass Plug Cutaway ([turn], [build]) ----------
const PullChainPendant: React.FC<{hm: HMats; base: Mats; p: V3; f: number}> = ({hm, base, p, f}) => {
  const sway = 0.08 * Math.sin(f * 0.14);
  return (
    <group position={p}>
      <M m={base.iron} g={cyl} p={[0, 0.42, 0]} s={[0.012, 0.84, 0.012]} sh={false} />
      <M m={hm.navy} g={cone} p={[0, 0.08, 0]} s={[0.34, 0.14, 0.34]} sh={false} />
      <M m={hm.brass} g={cyl} p={[0, 0, 0]} s={[0.065, 0.1, 0.065]} />
      <M m={hm.bulbWarmOn} g={sph} p={[0, -0.1, 0]} s={[0.065, 0.08, 0.065]} sh={false} />
      {/* Beaded gold pull chain toggling gently */}
      <group position={[0.05, 0, 0]} rotation={[0, 0, sway]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <M key={i} m={hm.brass} g={sph} p={[0, -0.04 - i * 0.05, 0]} s={[0.014, 0.014, 0.014]} sh={false} />
        ))}
        <M m={hm.brass} g={sph} p={[0, -0.31, 0]} s={[0.025, 0.032, 0.025]} />
      </group>
    </group>
  );
};

const SeparablePlugCutaway: React.FC<{hm: HMats; p: V3; f: number}> = ({hm, p, f}) => {
  const cyc = 0.5 - 0.5 * Math.cos(f * 0.15);
  const gap = cyc < 0.6 ? (1 - cyc / 0.6) * 0.16 : 0;
  const lit = gap < 0.02;
  return (
    <group position={p}>
      {/* Rich walnut base */}
      <M m={hm.walnutPad} p={[0, 0.02, 0]} s={[0.56, 0.04, 0.38]} />
      {/* Lower threaded screw base with copper blade slots inside */}
      <M m={hm.brass} g={cyl} p={[-0.08, 0.075, 0]} s={[0.11, 0.07, 0.11]} />
      {[0.055, 0.075, 0.095].map((y) => (
        <M key={y} m={hm.copper} g={cyl} p={[-0.08, y, 0]} s={[0.116, 0.012, 0.116]} />
      ))}
      <M m={hm.porcelain} g={cyl} p={[-0.08, 0.135, 0]} s={[0.115, 0.055, 0.115]} />
      {/* Crisp dark rectangular prong slots */}
      <M m={hm.ebonite} p={[-0.125, 0.165, 0]} s={[0.022, 0.01, 0.052]} />
      <M m={hm.ebonite} p={[-0.035, 0.165, 0]} s={[0.022, 0.01, 0.052]} />
      {/* Animated separable cap (deep navy/bakelite) with TWO TWIN BRASS FLAT BLADES */}
      <group position={[-0.08, 0.25 + gap, 0]}>
        <M m={hm.navyD} g={cyl} p={[0, 0.05, 0]} s={[0.105, 0.08, 0.105]} />
        <M m={hm.brass} g={cyl} p={[0, 0.105, 0]} s={[0.045, 0.035, 0.045]} />
        <M m={hm.brass} p={[-0.045, -0.045, 0]} s={[0.016, 0.095, 0.042]} />
        <M m={hm.brass} p={[0.045, -0.045, 0]} s={[0.016, 0.095, 0.042]} />
        <M m={hm.crimson} g={cyl} p={[0.06, 0.15, 0]} s={[0.016, 0.12, 0.016]} r={[0, 0, -0.45]} />
      </group>
      {/* Pilot lamp lighting up as blades seat home */}
      <M m={hm.brass} g={cyl} p={[0.14, 0.07, 0]} s={[0.05, 0.06, 0.05]} />
      <M m={lit ? hm.bulbWarmOn : hm.bulbWarmOff} g={sph} p={[0.14, 0.165, 0]} s={[0.072, 0.09, 0.072]} sh={false} />
    </group>
  );
};

// ---------- Hero Prop 5: Table Flatiron + Brass Desk Fan + Outlet Caps ([deal]) ----------
const ApplianceDemoSet: React.FC<{hm: HMats; base: Mats; p: V3; f: number}> = ({hm, base, p, f}) => {
  const spin = f * 0.45;
  return (
    <group position={p}>
      {/* Polished Flatiron */}
      <VintageFlatiron hm={hm} base={base} p={[-0.24, 0, 0.05]} sc={1.15} ry={0.25} />
      {/* Miniature Table Outlet Block with two-prong cap plugged in */}
      <M m={hm.walnutPad} p={[0.02, 0.03, 0.08]} s={[0.18, 0.06, 0.14]} />
      <M m={hm.ebonite} g={cyl} p={[0.02, 0.08, 0.08]} s={[0.05, 0.04, 0.05]} />
      <M m={hm.ebonite} g={cyl} p={[0.1, 0.075, -0.05]} s={[0.04, 0.035, 0.04]} />
      {/* Brass-Blade Desk Fan spinning cleanly */}
      <group position={[0.28, 0, -0.02]} rotation={[0, -0.3, 0]}>
        <M m={base.iron} g={cyl} p={[0, 0.025, 0]} s={[0.12, 0.05, 0.12]} />
        <M m={base.iron} g={cyl} p={[0, 0.14, 0]} s={[0.022, 0.18, 0.022]} />
        <M m={hm.navy} g={cyl} p={[0, 0.24, -0.02]} s={[0.065, 0.09, 0.065]} r={[Math.PI / 2, 0, 0]} />
        <group position={[0, 0.24, 0.055]} rotation={[0, 0, spin]}>
          <M m={hm.brass} p={[0, 0, 0]} s={[0.24, 0.035, 0.008]} r={[0.25, 0, 0]} />
          <M m={hm.brass} p={[0, 0, 0]} s={[0.035, 0.24, 0.008]} r={[0, 0.25, 0]} />
        </group>
      </group>
    </group>
  );
};

// ---------- Hero Prop 6: Golden-Hour Curbside Hubbell Wall Receptacle Monument ([spread]) ----------
const HubbellWallDisplay: React.FC<{hm: HMats; base: Mats; p: V3; f: number}> = ({hm, base, p, f}) => {
  const snap = 0.5 + 0.5 * Math.sin(f * 0.15);
  const gapZ = snap < 0.45 ? (1 - snap / 0.45) * 0.09 : 0;
  return (
    <group position={p}>
      <M m={base.stone} p={[0, 0.05, 0]} s={[0.66, 0.1, 0.5]} />
      <M m={hm.navy} p={[0, 0.65, 0]} s={[0.44, 1.15, 0.34]} />
      <M m={hm.navyD} p={[0, 1.25, 0]} s={[0.5, 0.08, 0.4]} />
      <M m={hm.bulbWarmOn} g={sph} p={[0, 1.44, 0]} s={[0.15, 0.17, 0.15]} sh={false} />
      <M m={hm.outletPlate} g={plane} p={[0, 0.88, 0.175]} s={[0.24, 0.36, 1]} sh={false} />
      <M m={hm.plugPlaque} g={plane} p={[0, 0.42, 0.175]} s={[0.32, 0.16, 1]} sh={false} />
      {/* Animated lower two-prong plug cap snapping into receptacle */}
      <group position={[0, 0.78, 0.21 + gapZ]}>
        <M m={hm.brass} p={[-0.025, 0, -0.03]} s={[0.012, 0.026, 0.05]} />
        <M m={hm.brass} p={[0.025, 0, -0.03]} s={[0.012, 0.026, 0.05]} />
        <M m={hm.ebonite} p={[0, 0, 0.01]} s={[0.08, 0.055, 0.04]} />
        <M m={hm.crimson} g={cyl} p={[0, -0.09, 0.02]} s={[0.014, 0.16, 0.014]} r={[0.2, 0, 0]} />
      </group>
    </group>
  );
};

const Pendant: React.FC<{hm: HMats; base: Mats; p: V3}> = ({hm, base, p}) => (
  <group position={p}>
    <M m={base.iron} g={cyl} p={[0, 0.35, 0]} s={[0.01, 0.7, 0.01]} sh={false} rc={false} />
    <M m={hm.navy} g={cone} p={[0, 0.08, 0]} s={[0.42, 0.18, 0.42]} sh={false} rc={false} />
    <M m={base.lamp} g={sph} p={[0, -0.03, 0]} s={[0.07, 0.07, 0.07]} sh={false} rc={false} />
  </group>
);

// ---------- Complete Hardware Shop + Night Workshop Set ----------
const HardwareSet: React.FC<{hm: HMats; base: Mats; isParlor: boolean}> = ({hm, base, isParlor}) => {
  const pend: V3[] = [[0, 3.05, -8.2], [0, 3.05, -4.5], [0, 3.15, -1.5]];
  return (
    <group>
      <M m={hm.floorTile} g={plane} p={[0, 0, -4]} s={[8.2, 16.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={hm.wall} p={[0, 1.85, -12.0]} s={[8.2, 3.7, 0.12]} />
      <M m={hm.wallS} p={[-4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={hm.wallS} p={[4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={hm.wall} p={[-2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={hm.wall} p={[2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={hm.wall} p={[0, 3.15, 4.0]} s={[2.5, 1.1, 0.12]} />
      <M m={hm.tin} g={plane} p={[0, 3.68, -4]} s={[8.2, 16.2, 1]} r={[Math.PI / 2, 0, 0]} sh={false} rc={false} />
      <M m={base.roof} p={[0, 3.8, -4]} s={[8.3, 0.2, 16.4]} sh={false} />
      {[-10, -7, -4, -1, 2].map((z) => (
        <M key={z} m={base.woodD} p={[0, 3.55, z]} s={[8.0, 0.18, 0.22]} sh={false} rc={false} />
      ))}
      {pend.map((p, i) => <Pendant key={i} hm={hm} base={base} p={p} />)}

      <HardwareShelves hm={hm} base={base} />
      <M m={hm.wallChart} p={[-1.6, 2.1, -11.92]} s={[0.9, 1.1, 0.04]} sh={false} />
      <M m={hm.clock} g={circ} p={[2.4, 2.2, -11.92]} s={[0.32, 0.32, 1]} sh={false} rc={false} />
      <M m={isParlor ? hm.indoorParlor : hm.indoorHubbell} p={[0, 2.5, -11.92]} s={[1.45, 0.68, 0.04]} sh={false} />

      <group position={[2.52, 0, -4.45]}>
        <M m={base.woodD} p={[0, 0.22, 0]} s={[0.62, 0.44, 2.3]} />
        <M m={hm.navy} p={[0, 0.48, 0]} s={[0.66, 0.1, 2.34]} />
      </group>

      <group position={[-2.5, 0, 1.6]}>
        <M m={base.counter} p={[0, 0.45, 0]} s={[1.6, 0.9, 0.72]} />
        <M m={base.counterTop} p={[0, 0.94, 0]} s={[1.7, 0.08, 0.82]} />
        <M m={hm.brass} p={[-0.2, 1.08, 0]} s={[0.45, 0.22, 0.38]} />
        <M m={hm.regKeys} g={plane} p={[-0.2, 1.22, 0.12]} s={[0.4, 0.14, 1]} r={[-0.5, 0, 0]} sh={false} />
        <M m={hm.regTag} g={plane} p={[-0.2, 1.32, 0.02]} s={[0.26, 0.1, 1]} sh={false} />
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
          <M m={hm.dayWin} g={plane} p={[x, 1.55, 3.93]} r={[0, Math.PI, 0]} s={[1.9, 1.5, 1]} sh={false} rc={false} />
          <M m={hm.hardWin} g={plane} p={[x, 1.55, 4.19]} s={[1.9, 1.55, 1]} sh={false} rc={false} />
          <M m={hm.navyD} p={[x, 0.74, 4.21]} s={[2.0, 0.08, 0.12]} />
          <M m={hm.navyD} p={[x, 2.36, 4.21]} s={[2.0, 0.08, 0.12]} />
        </group>
      ))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.24, 0, 4.08]} rotation={[0, sx * -1.54, 0]}>
          <M m={hm.navyD} p={[-sx * 0.55, 1.3, 0]} s={[1.1, 2.6, 0.06]} />
          <M m={base.glass} g={plane} p={[-sx * 0.55, 1.48, 0.04]} s={[0.88, 1.55, 1]} sh={false} rc={false} />
        </group>
      ))}

      {[-1, 1].map((sx) => (
        <group key={'f' + sx}>
          <M m={hm.facade} p={[sx * 2.65, 2.3, 4.12]} s={[2.9, 4.6, 0.12]} />
          <M m={hm.navy} p={[sx * 2.65, 0.3, 4.21]} s={[2.9, 0.6, 0.1]} />
        </group>
      ))}
      <M m={hm.facade} p={[0, 3.6, 4.12]} s={[2.4, 2.0, 0.12]} />
      <M m={base.stone} p={[-3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[0, 4.55, 4.26]} s={[8.4, 0.28, 0.34]} />
      <M m={base.iron} p={[0, 3.68, 4.2]} s={[3.85, 1.0, 0.05]} />
      <M m={hm.storeSign} p={[0, 3.68, 4.24]} s={[3.65, 0.88, 0.04]} />
      <M m={hm.navyAwning} g={plane} p={[0, 2.75, 4.72]} s={[8.1, 1.05, 1]} r={[-0.95, 0, 0]} />
      <M m={hm.cream} g={plane} p={[0, 2.32, 5.18]} s={[8.1, 0.24, 1]} sh={false} />

      {/* Bridgeport Night Machine Workshop (x = 10..14, z = -1.5..4.0) */}
      <M m={hm.workFloor} g={plane} p={[12, 0, 1.2]} s={[4.2, 5.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={hm.workWall} p={[12, 1.6, -1.5]} s={[4.2, 3.2, 0.1]} />
      <M m={hm.workWall} p={[9.95, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={hm.workWall} p={[14.05, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={hm.nightWin} g={plane} p={[11.45, 2.0, -1.43]} s={[1.15, 1.05, 1]} sh={false} rc={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[1.25, 0.06, 0.05]} sh={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[0.06, 1.15, 0.05]} sh={false} />
      <M m={hm.peg} g={plane} p={[12.95, 1.85, -1.43]} s={[1.6, 1.0, 1]} sh={false} />
      <M m={hm.indoorHubbell} p={[12.95, 2.6, -1.43]} s={[1.1, 0.45, 0.03]} sh={false} />
      <group position={[11.4, 0, -1.05]}>
        <M m={base.wood} p={[0, 0.86, 0]} s={[2.3, 0.06, 0.7]} />
        {[[-1.05, -0.28], [1.05, -0.28], [-1.05, 0.28], [1.05, 0.28]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.42, z]} s={[0.08, 0.84, 0.08]} />
        ))}
        <M m={hm.blueprint} g={plane} p={[-0.2, 0.9, 0.04]} s={[0.62, 0.46, 1]} r={[-Math.PI / 2, 0, 0.08]} sh={false} />
        <M m={base.woodD} p={[0.22, 0.98, -0.12]} s={[0.56, 0.03, 0.4]} r={[0.62, 0, 0]} />
        <M m={hm.blueprint} g={plane} p={[0.22, 1.0, -0.1]} s={[0.52, 0.36, 1]} r={[-0.95, 0, 0]} sh={false} />
        <M m={base.iron} g={cyl} p={[-0.85, 0.92, -0.18]} s={[0.1, 0.04, 0.1]} />
        <M m={base.iron} g={cyl} p={[-0.85, 1.16, -0.18]} s={[0.015, 0.46, 0.015]} />
        <M m={hm.navy} g={cone} p={[-0.74, 1.34, -0.14]} s={[0.24, 0.14, 0.24]} r={[0.3, 0, -0.5]} sh={false} />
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
  const {hm, base} = d;
  const isParlor = sh.name === 'problem' || sh.name === 'mock';
  return (
    <>
      <HardwareSet hm={hm} base={base} isParlor={isParlor} />
      <Town tod={tod} />
      <StreetClock hours={st.clock} />
      {st.cars.map((c, i) => <Car key={i} c={c} />)}

      {(sh.name === 'hook' || sh.name === 'end') && (
        <SeparablePlugHero hm={hm} p={[0, 0.01, -4.1]} f={f} sc={1.08} ry={sh.name === 'end' ? 0.16 : 0} />
      )}
      {sh.name === 'problem' && <CeilingSocketTrap hm={hm} base={base} p={[0, 0.01, -4.1]} f={f} />}
      {sh.name === 'mock' && <HubbellSketchEasel hm={hm} base={base} p={[0, 0.01, -4.1]} />}

      {sh.name === 'mess' && (
        <group>
          {/* Draped braided storefront wire throwing electric sparks clearly at doorway threshold & mid-arch */}
          <M m={hm.cordDark} g={cyl} p={[0, 1.72, 5.15]} s={[0.018, 2.5, 0.018]} r={[0, 0, Math.PI / 2 - 0.14]} />
          <M m={hm.cordDark} g={cyl} p={[0, 0.85, 5.15]} s={[0.016, 1.4, 0.016]} r={[0.15, 0, 0.2]} />
          <SparkBurst hm={hm} p={[0.42, 1.62, 5.2]} f={f} sc={1.15} />
          <SparkBurst hm={hm} p={[-0.35, 1.15, 5.2]} f={f + 5} sc={1.05} />
        </group>
      )}

      {sh.name === 'worse' && (
        <group position={[-21.55, 0, 5.05]}>
          {/* Crates stacked high with ordinary plain brass bulb sockets */}
          <M m={base.wood} p={[0, 0.25, 0]} s={[0.55, 0.5, 0.45]} />
          {[-0.14, 0.0, 0.14].map((x) => (
            <M key={x} m={hm.brass} g={cyl} p={[x, 0.58, 0]} s={[0.045, 0.12, 0.045]} />
          ))}
        </group>
      )}

      {(sh.name === 'turn' || sh.name === 'build') && (
        <>
          <PullChainPendant hm={hm} base={base} p={[11.98, 2.08, -0.95]} f={f} />
          <SeparablePlugCutaway hm={hm} p={[12.15, 0.89, -0.98]} f={f} />
        </>
      )}

      {sh.name === 'deal' && <ApplianceDemoSet hm={hm} base={base} p={[0.35, 0.755, -8.2]} f={f} />}
      {sh.name === 'spread' && <HubbellWallDisplay hm={hm} base={base} p={[4.55, 0, 5.95]} f={f} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
