// Set, props & textures for 08_goodyear v2 (Woburn Pine Store Stove -> Sap/Mail/Asphalt Outdoors -> Teakettle Kitchen & Courtroom).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawBrick, drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, cl, ease, W, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '08_goodyear/voice.wav',
  bed: '08_goodyear/bed.wav',
};

const INK = '#241726';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const torus = new THREE.TorusGeometry(1, 0.36, 12, 24);
const sph = new THREE.SphereGeometry(1, 18, 14);
const plane = new THREE.PlaneGeometry(1, 1);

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
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Warm knotty pine floorboards for Woburn General Store (zero checkered linoleum)
function paintPineBoards() {
  const t = drawWood('#6b4628', {planks: 6, seed: 11});
  t.repeat.set(4, 4);
  return t;
}

// Olive-sage tongue-and-groove timber shop wall
function paintStoreWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#53614a';
  g.fillRect(0, 0, 256, 152);
  g.strokeStyle = '#3b4635';
  g.lineWidth = 3;
  for (let x = 0; x <= 256; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 152); g.stroke();
  }
  g.fillStyle = '#4e331e';
  g.fillRect(0, 152, 256, 104);
  g.fillStyle = '#2d1c10';
  g.fillRect(0, 148, 256, 8);
  const t = tex(c, true);
  t.repeat.set(4, 1);
  return t;
}

// Terracotta tile kitchen & courtroom floor
function paintTerracottaTiles() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#683f2e';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#3c241b';
  g.lineWidth = 5;
  for (let y = 0; y < 256; y += 64) {
    const off = (y / 64) % 2 === 0 ? 0 : 32;
    for (let x = -32; x < 256; x += 64) g.strokeRect(x + off, y, 64, 64);
  }
  const t = tex(c, true);
  t.repeat.set(4, 4);
  return t;
}

// Muddy dirt post-road texture
function paintDirtRoad() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#6e5238';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const x = hash(i * 3.1) * 256, y = hash(i * 5.7) * 256, r = 6 + hash(i * 7.3) * 14;
    g.fillStyle = i % 2 === 0 ? '#5c422c' : '#7f6246';
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const t = tex(c, true);
  t.repeat.set(6, 6);
  return t;
}

// Black summer asphalt ground with faint heat-crackle grain
function paintAsphalt() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#2e323c';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    g.fillStyle = i % 2 === 0 ? '#232730' : '#3a404c';
    g.fillRect(hash(i * 2.1) * 256, hash(i * 4.3) * 256, 3, 3);
  }
  const t = tex(c, true);
  t.repeat.set(8, 8);
  return t;
}

function paintSky(s: typeof LOOK_SKY.day) {
  const c = cv(512, 256), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 256);
  s.stops.forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  return tex(c, true);
}

type RMats = {
  pineFloor: THREE.MeshToonMaterial;
  storeWall: THREE.MeshToonMaterial;
  terracotta: THREE.MeshToonMaterial;
  plasterWall: THREE.MeshToonMaterial;
  dirtRoad: THREE.MeshToonMaterial;
  asphalt: THREE.MeshToonMaterial;
  brickRed: THREE.MeshToonMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  castIron: THREE.MeshToonMaterial;
  mahogany: THREE.MeshToonMaterial;
  emberGlow: THREE.MeshBasicMaterial;
  sapCream: THREE.MeshToonMaterial;
  meltBrown: THREE.MeshToonMaterial;
  curedBlack: THREE.MeshToonMaterial;
  steamWhite: THREE.MeshBasicMaterial;
  copper: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  velvetRed: THREE.MeshToonMaterial;
  iceBlue: THREE.MeshToonMaterial;
  slickYellow: THREE.MeshToonMaterial;
  canvasBag: THREE.MeshToonMaterial;
  timberWagon: THREE.MeshToonMaterial;
  parchment: THREE.MeshToonMaterial;
  sulfurBanner: THREE.MeshToonMaterial;
  janTag: THREE.MeshToonMaterial;
  julTag: THREE.MeshToonMaterial;
  mailSign: THREE.MeshToonMaterial;
  postSign: THREE.MeshToonMaterial;
  patentPlaque: THREE.MeshToonMaterial;
  napoleonPlaque: THREE.MeshToonMaterial;
  debtPlaque: THREE.MeshToonMaterial;
  worksBanner: THREE.MeshToonMaterial;
  problemBanner: THREE.MeshToonMaterial;
  endPlaque: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      pineFloor: toon({map: paintPineBoards(), gradientMap: r}),
      storeWall: toon({map: paintStoreWall(), gradientMap: r}),
      terracotta: toon({map: paintTerracottaTiles(), gradientMap: r}),
      plasterWall: toon({color: '#cabfa6', gradientMap: r}),
      dirtRoad: toon({map: paintDirtRoad(), gradientMap: r}),
      asphalt: toon({map: paintAsphalt(), gradientMap: r}),
      brickRed: toon({map: drawBrick('#84382a', '#cdb89b'), gradientMap: r}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      castIron: new THREE.MeshToonMaterial({color: '#252930', gradientMap: r}),
      mahogany: new THREE.MeshToonMaterial({color: '#4b2a1b', gradientMap: r}),
      emberGlow: new THREE.MeshBasicMaterial({color: '#ff6d1f'}),
      sapCream: new THREE.MeshToonMaterial({color: '#d9c58e', gradientMap: r}),
      meltBrown: new THREE.MeshToonMaterial({color: '#6b4223', gradientMap: r}),
      curedBlack: new THREE.MeshToonMaterial({color: '#1e2128', gradientMap: r}),
      steamWhite: new THREE.MeshBasicMaterial({color: '#f2f6ff', transparent: true, opacity: 0.72, depthWrite: false}),
      copper: new THREE.MeshToonMaterial({color: '#b85c2d', gradientMap: r}),
      brass: new THREE.MeshToonMaterial({color: '#d4a63a', gradientMap: r}),
      velvetRed: new THREE.MeshToonMaterial({color: '#7c1e24', gradientMap: r}),
      iceBlue: toon({color: '#b8e0f6', gradientMap: r}),
      slickYellow: toon({color: '#ebba2c', gradientMap: r}),
      canvasBag: toon({color: '#a89674', gradientMap: r}),
      timberWagon: toon({map: drawWood('#5e3d24', {planks: 3, seed: 6}), gradientMap: r}),
      parchment: new THREE.MeshToonMaterial({color: '#dfd2b4', gradientMap: r}),
      sulfurBanner: toon({map: drawPlaque([['WOBURN · 1839', 1.25, '#fbf3e0'], ['SULFUR & RAW GUM', 0.85, '#f6e7b4']], {w: 768, h: 256, bg: '#2f4532', border: INK}), gradientMap: r}),
      janTag: toon({map: drawPlaque([['JANUARY', 1.25, '#fbf3e0'], ['FROZE LIKE BRICKS', 0.82, '#c8ecff']], {w: 512, h: 256, bg: '#274d6e', border: INK}), gradientMap: r}),
      julTag: toon({map: drawPlaque([['JULY', 1.25, '#fbf3e0'], ['MELTED INTO GLUE', 0.82, '#ffe0b4']], {w: 512, h: 256, bg: '#8a3922', border: INK}), gradientMap: r}),
      mailSign: toon({map: drawPlaque([['U.S. MAIL · BOSTON', 1.22, '#fbf3e0'], ['DISSOLVED BAGS', 0.85, '#f6d8a6']], {w: 512, h: 256, bg: '#5e3d24', border: INK}), gradientMap: r}),
      postSign: toon({map: drawPlaque([['BOSTON POST OFFICE', 1.22, '#fbf3e0'], ['1837', 0.9, '#f6e7b4']], {w: 768, h: 256, bg: '#3e291c', border: INK}), gradientMap: r}),
      patentPlaque: new THREE.MeshToonMaterial({map: drawPlaque([['PATENT #3,633', 1.28, '#fbf3e0'], ['JUNE 15, 1844', 0.86, '#f6e7b4']], {w: 512, h: 256, bg: '#163626', border: INK}), gradientMap: r}),
      napoleonPlaque: new THREE.MeshToonMaterial({map: drawPlaque([['NAPOLEON III · 1855', 1.18, '#fbf3e0'], ['LEGION OF HONOR', 0.86, '#f6e7b4']], {w: 512, h: 256, bg: '#480e16', border: INK}), gradientMap: r}),
      debtPlaque: toon({map: drawPlaque([['$200,000 IN DEBT', 1.22, '#fbf3e0'], ['DIED 1860 · SAVED INDUSTRY', 0.78, '#f6d8a6']], {w: 640, h: 256, bg: '#2b2f3a', border: INK}), gradientMap: r}),
      worksBanner: toon({map: drawPlaque([['GOODYEAR RUBBER WORKS', 1.2, '#fbf3e0'], ['TIRES · BOOTS · COATS', 0.82, '#f6e7b4']], {w: 1024, h: 256, bg: '#3a221c', border: INK}), gradientMap: r}),
      problemBanner: toon({map: drawPlaque([['EARLY INDIA RUBBER · 1834', 1.18, '#fbf3e0'], ['FREEZES HARD · MELTS FAST', 0.82, '#c8ecff']], {w: 1024, h: 256, bg: '#274d6e', border: INK}), gradientMap: r}),
      endPlaque: toon({map: drawPlaque([['VULCANIZED · 1839', 1.22, '#fbf3e0'], ['SIZZLING SHOP STOVE', 0.84, '#f6e7b4']], {w: 512, h: 256, bg: '#8a3922', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Animated sulfur/steam rings rising off glowing iron stove or copper teakettle
const SteamRings: React.FC<{rm: RMats; f: number; p: V3; count?: number}> = ({rm, f, p, count = 4}) => (
  <group position={p}>
    {Array.from({length: count}, (_, i) => {
      const cyc = ((f * 0.032 + i / count) % 1);
      const sc = 0.04 + cyc * 0.08;
      return (
        <M
          key={i}
          m={rm.steamWhite}
          g={sph}
          p={[Math.sin(f * 0.1 + i * 2.3) * 0.03, cyc * 0.36, Math.cos(f * 0.08 + i) * 0.025]}
          s={[sc, sc * 0.75, sc]}
          sh={false}
          rc={false}
        />
      );
    })}
  </group>
);

// Classic Cast-Iron Potbellied Stove (`p` = floor origin, top lid sits at y = 1.04)
const PotbelliedStove: React.FC<{
  rm: RMats;
  p: V3;
  f: number;
  lf: number;
  phase: string;
}> = ({rm, p, f, lf, phase}) => {
  const kBlaze = W('worse', 'blazing');
  const kBounce = W('turn', 'bounce');
  // In worse, raw sap arcs from Goodyear's hand at [-1.05, 1.18, -0.15] onto [0, 1.07, 0]
  const throwT = phase === 'worse' ? ease(cl((lf - (kBlaze - 18)) / 18)) : 1;
  const sapX = phase === 'worse' ? -1.05 * (1 - throwT) : 0.0;
  const sapY = phase === 'worse'
    ? 1.15 * (1 - throwT) + 1.07 * throwT + Math.sin(throwT * Math.PI) * 0.28
    : 1.07;

  // In turn, cured black edge bounces vertically on 'bounce'
  const bPhase = phase === 'turn' ? Math.max(0, lf - kBounce) : 0;
  const bounceY = phase === 'turn' && lf >= kBounce
    ? 1.07 + Math.abs(Math.sin(bPhase * 0.22)) * 0.14
    : 1.07;

  return (
    <group position={p}>
      {/* Hearth base plate */}
      <M m={rm.castIron} p={[0, 0.03, 0]} s={[0.68, 0.06, 0.68]} />
      {/* Tapered cast-iron legs */}
      {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([lx, lz], i) => (
        <M key={i} m={rm.castIron} g={cyl} p={[lx, 0.14, lz]} s={[0.04, 0.22, 0.04]} />
      ))}
      {/* Bulging cast-iron firebox & ash lip */}
      <M m={rm.castIron} g={cyl} p={[0, 0.42, 0]} s={[0.25, 0.38, 0.25]} />
      <M m={rm.castIron} g={sph} p={[0, 0.56, 0]} s={[0.29, 0.22, 0.29]} />
      <M m={rm.castIron} g={cyl} p={[0, 0.82, 0]} s={[0.22, 0.36, 0.22]} />
      {/* Glowing coal grate front window (+Z facing camera!) */}
      <M m={rm.emberGlow} p={[0, 0.46, 0.24]} s={[0.22, 0.14, 0.04]} sh={false} />
      {/* Vertical grate bars */}
      {[-0.07, 0, 0.07].map((gx, i) => (
        <M key={i} m={rm.castIron} p={[gx, 0.46, 0.265]} s={[0.018, 0.16, 0.02]} />
      ))}
      {/* Glowing hot flat stove rim & top lid */}
      <M m={rm.castIron} g={cyl} p={[0, 1.01, 0]} s={[0.28, 0.06, 0.28]} />
      <M m={rm.emberGlow} g={cyl} p={[0, 1.045, 0]} s={[0.17, 0.012, 0.17]} sh={false} />
      {/* Stovepipe placed slightly behind lid (-Z) so it frames cleanly */}
      <M m={rm.castIron} g={cyl} p={[0, 2.35, -0.18]} s={[0.09, 2.65, 0.09]} />
      {/* Phase-specific sizzling gum / charred bouncing disk */}
      {(phase === 'hook' || phase === 'worse') && (
        <group>
          <M m={rm.sapCream} g={sph} p={[sapX, sapY, 0.03]} s={[0.095, 0.035, 0.085]} />
          <M m={rm.meltBrown} g={cyl} p={[0.02, 1.055, 0.02]} s={[0.13, 0.012, 0.13]} />
          {(phase === 'hook' || throwT > 0.92) && <SteamRings rm={rm} f={f} p={[0, 1.08, 0]} count={5} />}
        </group>
      )}
      {phase === 'turn' && (
        <group>
          <M m={rm.curedBlack} g={cyl} p={[0, bounceY, 0.03]} s={[0.14, 0.032, 0.14]} />
          <M m={rm.brass} p={[0.20, 1.06, 0.08]} s={[0.04, 0.02, 0.18]} r={[0, -0.3, 0]} />
          <SteamRings rm={rm} f={f} p={[0, 1.08, 0]} count={3} />
        </group>
      )}
    </group>
  );
};

// Zone A: 1839 Woburn Pine-Plank General Store (x=-20.5..-9.5, z=-5.4..12.0)
const WoburnGeneralStore: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => (
  <group>
    <M m={rm.pineFloor} g={plane} p={[-15.0, 0, 3.2]} s={[12.5, 17.5, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={rm.storeWall} p={[-15.0, 1.9, -5.2]} s={[11.2, 3.8, 0.2]} sh={false} />
    <M m={rm.storeWall} p={[-20.5, 1.9, 3.2]} s={[0.2, 3.8, 17.5]} sh={false} />
    <M m={rm.storeWall} p={[-9.5, 1.9, 3.2]} s={[0.2, 3.8, 17.5]} sh={false} />
    <M m={rm.timberWagon} p={[-15.0, 3.85, 3.2]} s={[11.2, 0.18, 17.5]} />
    {/* Store banner placed left of stovepipe so pipe never bisects text */}
    <M m={rm.sulfurBanner} g={plane} p={[-16.85, 2.75, -5.06]} s={[2.5, 0.82, 1]} sh={false} />
    {/* Iron Debtor's Jail Gate motif along left rear bay x=-18.4, z=-4.8 */}
    <group position={[-18.4, 0, -4.75]}>
      {[-0.45, -0.22, 0, 0.22, 0.45].map((bx, i) => (
        <M key={i} m={rm.castIron} g={cyl} p={[bx, 1.3, 0]} s={[0.025, 2.6, 0.025]} />
      ))}
      <M m={rm.castIron} p={[0, 1.3, 0]} s={[1.15, 0.06, 0.05]} />
    </group>
    {/* Background wooden flour barrels & sulfur sample crates */}
    {[-17.4, -12.8, -11.9].map((bx, i) => (
      <group key={i} position={[bx, 0, -4.15]}>
        <M m={rm.timberWagon} g={cyl} p={[0, 0.42, 0]} s={[0.32, 0.84, 0.32]} />
        <M m={rm.castIron} g={cyl} p={[0, 0.65, 0]} s={[0.33, 0.05, 0.33]} />
        <M m={rm.canvasBag} g={sph} p={[0, 0.88, 0]} s={[0.25, 0.14, 0.25]} />
      </group>
    ))}
    {/* Central Hero Potbellied Stove at [-15.0, 0, -0.8] */}
    <PotbelliedStove rm={rm} p={[-15.0, 0, -0.8]} f={f} lf={lf} phase={phase} />
    {/* Warm firebox glow */}
    <pointLight color="#ff8838" intensity={2.6} distance={4.8} decay={1.6} position={[-15.0, 0.65, -0.3]} />
    {/* In mock phase add small sulfur & gum display barrel side-by-side */}
    {phase === 'mock' && (
      <group position={[-15.0, 1.07, -0.78]}>
        <M m={rm.brass} g={cyl} p={[-0.14, 0.07, 0.05]} s={[0.07, 0.14, 0.07]} />
        <M m={rm.sapCream} g={sph} p={[0.12, 0.05, 0.05]} s={[0.10, 0.05, 0.09]} />
      </group>
    )}
  </group>
);

// Zone B: Kitchen Teakettle Steam Press (`build`) OR Mahogany Court & Napoleon III Medal (`deal`)
const KitchenAndCourt: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const kMedal = W('deal', 'Napoleon');
  const medalLift = phase === 'deal' ? ease(cl((lf - kMedal) / 16)) * 0.12 : 0;

  return (
    <group>
      <M m={rm.terracotta} g={plane} p={[13.0, 0, 0.4]} s={[6.4, 11.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.plasterWall} p={[13.0, 1.8, -5.15]} s={[6.4, 3.6, 0.2]} sh={false} />
      <M m={rm.plasterWall} p={[9.95, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.plasterWall} p={[16.0, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.timberWagon} p={[13.0, 3.6, 0.4]} s={[6.4, 0.2, 11.6]} />
      {/* Background hearth fireplace */}
      <M m={rm.brickRed} p={[14.2, 1.2, -4.6]} s={[2.1, 2.4, 0.9]} />
      <M m={rm.emberGlow} p={[14.2, 0.4, -4.12]} s={[0.9, 0.55, 0.08]} sh={false} />
      {/* Shared oak bench at [12.0, 0, -1.0] (dark bare MeshToonMaterial to avoid spotlight washout) */}
      <group position={[12.0, 0, -1.0]}>
        <M m={rm.mahogany} p={[0, 0.44, 0]} s={[2.1, 0.88, 0.85]} />
        {phase === 'build' && (
          <group position={[0, 0.88, 0]}>
            {/* Steaming Copper & Brass Teakettles */}
            {[-0.56, -0.22].map((kx, i) => (
              <group key={i} position={[kx, 0, 0]}>
                <M m={i === 0 ? rm.copper : rm.brass} g={cyl} p={[0, 0.09, 0]} s={[0.12, 0.18, 0.12]} />
                <M m={rm.castIron} g={cyl} p={[0, 0.19, 0]} s={[0.065, 0.03, 0.065]} />
                <M m={i === 0 ? rm.copper : rm.brass} p={[0.12, 0.12, 0]} s={[0.09, 0.035, 0.035]} r={[0, 0, 0.5]} />
                <SteamRings rm={rm} f={f + i * 17} p={[0.15, 0.16, 0]} count={4} />
              </group>
            ))}
            {/* Iron Pressure Steam Canister */}
            <M m={rm.castIron} g={cyl} p={[0.06, 0.13, -0.05]} s={[0.13, 0.26, 0.13]} />
            <M m={rm.curedBlack} g={cyl} p={[0.06, 0.04, 0.18]} s={[0.09, 0.04, 0.09]} />
            {/* Patent #3,633 Plaque pulled right beside canister so entire text fits in CU */}
            <group position={[0.42, 0.16, 0.05]} rotation={[0, -0.18, 0]}>
              <M m={rm.castIron} p={[0, 0, -0.02]} s={[0.48, 0.26, 0.03]} />
              <M m={rm.patentPlaque} g={plane} p={[0, 0, 0.0]} s={[0.44, 0.22, 1]} sh={false} />
            </group>
          </group>
        )}
        {phase === 'deal' && (
          <group position={[0, 0.88, 0]}>
            {/* Pirated legal parchment scrolls on left */}
            <M m={rm.parchment} g={cyl} p={[-0.65, 0.04, 0.05]} s={[0.05, 0.34, 0.05]} r={[0, 0, Math.PI / 2]} />
            <M m={rm.parchment} g={cyl} p={[-0.62, 0.09, -0.05]} s={[0.05, 0.32, 0.05]} r={[0.2, 0.3, Math.PI / 2]} />
            <M m={rm.mahogany} p={[-0.32, 0.03, 0.15]} s={[0.24, 0.04, 0.06]} />
            {/* Velvet Napoleon III Medal Podium */}
            <group position={[0.22, medalLift, 0.02]}>
              <M m={rm.velvetRed} p={[0, 0.05, 0]} s={[0.56, 0.10, 0.38]} />
              <M m={rm.brass} g={cyl} p={[0, 0.19, -0.02]} s={[0.11, 0.025, 0.11]} r={[Math.PI / 2, 0, 0]} />
              <M m={rm.velvetRed} p={[0, 0.27, -0.02]} s={[0.06, 0.10, 0.02]} />
              <group position={[0, 0.08, 0.21]}>
                <M m={rm.castIron} p={[0, 0, -0.015]} s={[0.48, 0.24, 0.02]} />
                <M m={rm.napoleonPlaque} g={plane} p={[0, 0, 0.0]} s={[0.44, 0.20, 1]} sh={false} />
              </group>
            </group>
          </group>
        )}
      </group>
    </group>
  );
};

// Zone C: Bespoke Outdoor Worlds per phase (`problem`, `mess`, `spread`, `end`)
const OutdoorWorlds: React.FC<{rm: RMats; f: number; lf: number; phase: string; isGolden: boolean}> = ({
  rm, f, lf, phase, isGolden,
}) => {
  const kMelt = W('problem', 'melted');
  const droopT = phase === 'problem' ? ease(cl((lf - kMelt) / 18)) : 1;
  const kDrip = W('mess', 'dripping');
  const wagonMelt = phase === 'mess' ? ease(cl((lf - kDrip) / 18)) : 1;

  return (
    <group>
      {/* Custom Horizon SkyDome */}
      <mesh geometry={new THREE.CylinderGeometry(160, 160, 130, 36, 1, true)} material={isGolden ? rm.skyGold : rm.skyDay} position={[0, 50, 19]} />
      <mesh geometry={new THREE.CircleGeometry(160, 28)} material={rm.skyDay} rotation={[Math.PI / 2, 0, 0]} position={[0, 115, 19]} />

      {/* Ground changes cleanly per historical outdoor era */}
      <M
        m={phase === 'spread' || phase === 'end' ? rm.asphalt : rm.dirtRoad}
        g={plane}
        p={[0, 0, 19]}
        s={[70, 50, 1]}
        r={[-Math.PI / 2, 0, 0]}
        sh={false}
      />

      {/* Backdrop Facade at z=12.6 tailored per outdoor phase */}
      <group position={[0, 0, 12.6]}>
        <M m={rm.brickRed} p={[0, 2.8, 0]} s={[12.5, 5.6, 1.4]} />
        <M m={rm.castIron} p={[0, 5.7, 0]} s={[12.9, 0.28, 1.6]} />
        <M
          m={phase === 'problem' ? rm.problemBanner : phase === 'spread' || phase === 'end' ? rm.worksBanner : rm.postSign}
          g={plane}
          p={[0, 3.65, 0.74]}
          s={[4.8, 1.15, 1]}
          sh={false}
        />
        <M m={rm.mahogany} p={[0, 1.25, 0.72]} s={[1.8, 2.5, 0.12]} />
      </group>

      {/* PROBLEM: January Frozen Boot vs July Molten Goo Contrast Plinth */}
      {phase === 'problem' && (
        <group position={[0, 0, 18.6]}>
          <M m={rm.timberWagon} p={[0, 0.40, 0]} s={[2.25, 0.80, 0.95]} />
          {/* Left January Frozen Ice Half */}
          <M m={rm.iceBlue} p={[-0.56, 0.82, 0]} s={[1.05, 0.06, 0.92]} />
          <M m={rm.curedBlack} p={[-0.68, 1.05, 0.04]} s={[0.16, 0.42, 0.26]} />
          <M m={rm.curedBlack} p={[-0.36, 1.08, 0.0]} s={[0.32, 0.46, 0.12]} />
          <M m={rm.janTag} g={plane} p={[-0.56, 0.56, 0.485]} s={[0.88, 0.44, 1]} sh={false} />
          {/* Right July Molten Goo Half (oozing puddle & melted drooping boot/coat) */}
          <M m={rm.meltBrown} g={cyl} p={[0.56, 0.82, 0.04]} s={[0.45, 0.03, 0.42]} />
          <M m={rm.meltBrown} g={cyl} p={[0.56, 0.78, 0.48]} s={[0.12, 0.18, 0.03]} />
          <M m={rm.meltBrown} p={[0.42, 0.96 - droopT * 0.11, 0.02]} s={[0.20, 0.30 - droopT * 0.17, 0.26]} r={[droopT * 0.55, 0, droopT * 0.4]} />
          <M m={rm.meltBrown} p={[0.72, 0.94 - droopT * 0.10, -0.02]} s={[0.26, 0.26 - droopT * 0.15, 0.14]} r={[droopT * 0.4, 0, -droopT * 0.3]} />
          <M m={rm.julTag} g={plane} p={[0.56, 0.56, 0.485]} s={[0.88, 0.44, 1]} sh={false} />
        </group>
      )}

      {/* MESS: 1837 Boston Spoked Wooden Mail Wagon Oozing Dissolved Bags */}
      {phase === 'mess' && (
        <group position={[0, 0, 18.5]}>
          <M m={rm.timberWagon} p={[0, 0.52, 0]} s={[2.1, 0.42, 1.05]} />
          {/* Wagon side rails */}
          <M m={rm.timberWagon} p={[0, 0.82, -0.48]} s={[2.1, 0.24, 0.08]} />
          <M m={rm.timberWagon} p={[-1.02, 0.82, 0]} s={[0.08, 0.24, 1.05]} />
          <M m={rm.timberWagon} p={[1.02, 0.82, 0]} s={[0.08, 0.24, 1.05]} />
          {/* 4 wooden spoked wheels */}
          {[[-0.78, 0.55], [0.78, 0.55], [-0.78, -0.55], [0.78, -0.55]].map(([wx, wz], i) => (
            <M key={i} m={rm.mahogany} g={cyl} p={[wx, 0.34, wz]} s={[0.34, 0.08, 0.34]} r={[Math.PI / 2, 0, 0]} />
          ))}
          <M m={rm.mailSign} g={plane} p={[0, 0.52, 0.535]} s={[1.15, 0.36, 1]} sh={false} />
          {/* Drooping canvas mail sacks & dripping puddles */}
          {[-0.55, 0.0, 0.55].map((sx, i) => (
            <group key={i} position={[sx, 0.86 - wagonMelt * 0.08, 0]}>
              <M m={rm.canvasBag} g={sph} p={[0, 0.08, 0]} s={[0.24, 0.22 - wagonMelt * 0.09, 0.22]} />
              <M m={rm.meltBrown} g={cyl} p={[0, -0.10, 0.22]} s={[0.14 + wagonMelt * 0.1, 0.02, 0.14 + wagonMelt * 0.1]} />
            </group>
          ))}
          <M m={rm.meltBrown} g={cyl} p={[0, 0.015, 0.55]} s={[0.45 + wagonMelt * 0.25, 0.02, 0.35 + wagonMelt * 0.2]} />
        </group>
      )}

      {/* SPREAD: 1898 Waterproof Gear Rack + Left/Right Side Pallets + $200,000 Debt Plaque */}
      {phase === 'spread' && (
        <group position={[0, 0, 17.8]}>
          <M m={rm.mahogany} p={[0, 0.42, 0]} s={[2.8, 0.84, 0.95]} />
          <M m={rm.slickYellow} p={[-0.95, 1.08, 0]} s={[0.42, 0.48, 0.18]} />
          <M m={rm.curedBlack} g={torus} p={[0.92, 1.15, 0]} s={[0.32, 0.32, 0.28]} />
          <M m={rm.curedBlack} p={[-0.35, 1.02, 0.05]} s={[0.18, 0.34, 0.26]} />
          <M m={rm.castIron} p={[0.32, 0.92, 0]} s={[0.45, 0.12, 0.38]} />
          <M m={rm.debtPlaque} g={plane} p={[0, 0.48, 0.49]} s={[1.55, 0.56, 1]} sh={false} />
          {/* Left display pallet beside woman & kid */}
          <group position={[-2.85, 0, 0.1]}>
            <M m={rm.timberWagon} p={[0, 0.32, 0]} s={[1.15, 0.64, 0.72]} />
            <M m={rm.slickYellow} p={[-0.25, 0.86, 0]} s={[0.38, 0.42, 0.16]} />
            <M m={rm.curedBlack} p={[0.28, 0.82, 0.04]} s={[0.18, 0.34, 0.24]} />
          </group>
          {/* Right tire & belt stack beside cop & man */}
          <group position={[2.85, 0, 0.1]}>
            <M m={rm.timberWagon} p={[0, 0.32, 0]} s={[1.15, 0.64, 0.72]} />
            <M m={rm.curedBlack} g={torus} p={[-0.18, 0.92, 0]} s={[0.28, 0.28, 0.25]} />
            <M m={rm.curedBlack} g={cyl} p={[0.28, 0.78, 0]} s={[0.22, 0.28, 0.22]} />
          </group>
        </group>
      )}

      {/* END: Sizzling Stove vs Treaded Car Tire Diptych right on Hot Asphalt */}
      {phase === 'end' && (
        <group position={[0, 0, 19.1]}>
          <M m={rm.castIron} p={[0, 0.38, 0]} s={[1.55, 0.76, 0.68]} />
          {/* Left side: scaled miniature sizzling cast-iron stove sitting flush on plinth top y=0.76 */}
          <group position={[-0.44, 0.76, -0.02]} scale={[0.56, 0.56, 0.56]}>
            <PotbelliedStove rm={rm} p={[0, 0, 0]} f={f} lf={lf} phase="hook" />
          </group>
          {/* Right side: big vulcanized treaded rubber tire gripping asphalt pedestal */}
          <group position={[0.42, 1.12, 0]}>
            <M m={rm.curedBlack} g={torus} p={[0, 0, 0]} s={[0.32, 0.32, 0.34]} />
            <M m={rm.castIron} g={cyl} p={[0, 0, 0]} s={[0.17, 0.12, 0.17]} r={[Math.PI / 2, 0, 0]} />
          </group>
          {/* Crest plaque lifted nicely to upper half of plinth above captions */}
          <M m={rm.endPlaque} g={plane} p={[0, 0.54, 0.355]} s={[0.98, 0.40, 1]} sh={false} />
        </group>
      )}
    </group>
  );
};

type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const sh = shotAt(f);
  const {rm} = d;
  const inStore = ['hook', 'mock', 'worse', 'turn'].includes(sh.name);
  const inKitchen = ['build', 'deal'].includes(sh.name);
  const inOutdoor = ['problem', 'mess', 'spread', 'end'].includes(sh.name);
  return (
    <>
      {inStore && <WoburnGeneralStore rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inKitchen && <KitchenAndCourt rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inOutdoor && <OutdoorWorlds rm={rm} f={f} lf={sh.lf} phase={sh.name} isGolden={tod === 'golden'} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
