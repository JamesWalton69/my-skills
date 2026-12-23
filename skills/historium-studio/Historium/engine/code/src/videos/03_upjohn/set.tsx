// Set, props & textures for 03_upjohn:
//   - Upjohn Pharmacy & Clinic (x = -4.1..4.1, z = -12..4.12) with checkerboard/oak floor, apothecary shelves & glass jars, demo table
//   - Midnight Workshop (x = 10..14, z = -1.5..4.0) with blueprint of Revolving Pan Drum + practical lamp
//   - Downtown Street (Town, DRUG STORE x = 14.4..19.4, Cars)
//   - Hero Props: PineHammerBoard, MarblesPillTray, RevolvingPillDrum, UpjohnCrateStack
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
  drawMatcap,
  drawPegboard,
  drawPlaque,
  drawRegister,
  drawTag,
  drawWallpaper,
  drawWood,
} from '../../engine/look/draw';
import {ease, pop, shotAt, W, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '03_upjohn/voice.wav',
  bed: '03_upjohn/bed.wav',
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

// ---------- custom Canvas2D painters ----------
function paintRunner() {
  const c = cv(256, 512), g = c.getContext('2d')!;
  g.fillStyle = '#265c5c';
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#1d4646';
  for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 6);
  g.fillStyle = '#f2e3c0';
  g.fillRect(14, 0, 12, 512);
  g.fillRect(230, 0, 12, 512);
  g.fillStyle = '#c8432a';
  g.fillRect(32, 0, 10, 512);
  g.fillRect(214, 0, 10, 512);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.strokeRect(3, 3, 250, 506);
  const t = tex(c, true);
  t.repeat.set(1, 4);
  return t;
}

function paintPharmaWindow() {
  const c = cv(256, 208), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 208);
  gr.addColorStop(0, '#5a3a26');
  gr.addColorStop(1, '#2a1d18');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 208);
  g.fillStyle = '#2f6f73';
  g.fillRect(0, 150, 256, 58);
  g.fillStyle = '#f2e3c0';
  g.fillRect(0, 144, 256, 8);
  // Apothecary show globes & pill bottles
  const cols = ['#c8432a', '#2ea888', '#e8b64a', '#3b78b8'];
  for (let i = 0; i < 4; i++) {
    const x = 38 + i * 58, y = 108;
    g.fillStyle = cols[i];
    g.beginPath();
    g.arc(x, y, 16, 0, 7);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = '#d8b060';
    g.fillRect(x - 10, y + 18, 20, 16);
  }
  g.fillStyle = '#fbf3e0';
  g.font = `900 20px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('DR. W.E. UPJOHN', 128, 28);
  g.font = `900 15px ${FONT}`;
  g.fillText('APOTHECARY · EST 1885', 128, 48);
  return tex(c);
}

function paintRedAwning() {
  const c = cv(512, 128), g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 === 0 ? '#b2391f' : '#fbf3e0';
    g.fillRect(i * 32, 0, 32, 128);
  }
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(0, 96, 512, 32);
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeRect(2, 2, 508, 124);
  return tex(c);
}

function paintPinePlank() {
  const c = cv(512, 320), g = c.getContext('2d')!;
  g.fillStyle = '#e5be7e';
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#cf9e58';
  for (let y = 0; y < 320; y += 24) g.fillRect(0, y, 512, 5);
  // Dark wood knot / test labels
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 308);
  g.fillStyle = '#241726';
  g.font = `900 26px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('RIVAL HARD PILL        UPJOHN FRIABLE', 256, 46);
  g.font = `900 18px ${FONT}`;
  g.fillText('PINE BOARD TEST · HAMMER VS THUMB', 256, 290);
  return tex(c);
}

function paintJarLabel(title: string, sub: string, bg: string, fg: string, seal = false) {
  const c = cv(256, 192), g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 192);
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.strokeRect(6, 6, 244, 180);
  g.fillStyle = fg;
  g.font = `900 26px ${FONT}`;
  g.textAlign = 'center';
  g.fillText(title, 128, 48);
  g.font = `900 18px ${FONT}`;
  g.fillText(sub, 128, 78);
  if (seal) {
    // Iconic Upjohn thumb crushing pill emblem
    g.fillStyle = '#f2d6bd';
    g.beginPath();
    g.ellipse(128, 132, 34, 22, -0.3, 0, 7);
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = '#fbf3e0';
    for (const [dx, dy] of [[-18, 18], [0, 24], [18, 16], [-10, 12], [12, 10]]) {
      g.beginPath();
      g.arc(128 + dx, 136 + dy, 5, 0, 7);
      g.fill();
      g.stroke();
    }
  }
  return tex(c);
}

function paintDrumBlueprint() {
  const c = cv(512, 384), g = c.getContext('2d')!;
  g.fillStyle = '#1c4e8a';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(220,240,255,0.22)';
  g.lineWidth = 1.5;
  for (let x = 24; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 24; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#eaf6ff';
  g.lineWidth = 4;
  // Revolving drum schematic circle + powder mist dots + arrow
  g.beginPath();
  g.arc(240, 195, 92, 0, 7);
  g.stroke();
  g.beginPath();
  g.arc(240, 195, 58, 0, 7);
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const ang = i * 0.78;
    g.beginPath();
    g.arc(240 + Math.cos(ang) * 32, 195 + Math.sin(ang) * 32, 10, 0, 7);
    g.stroke();
  }
  g.fillStyle = '#eaf6ff';
  g.font = `900 22px ${FONT}`;
  g.fillText('REVOLVING PILL PAN · 1885', 22, 34);
  g.font = `900 15px ${FONT}`;
  g.fillText('DRY POWDER + FINE WATER MIST', 22, 360);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 6;
  g.strokeRect(4, 4, 504, 376);
  return tex(c);
}

function paintNightWin() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#0f162b');
  gr.addColorStop(1, '#1e2c52');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#f6e7b4';
  for (const [sx, sy, r] of [[42, 40, 3], [118, 28, 2.5], [160, 75, 2], [65, 110, 2], [218, 128, 3]]) {
    g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill();
  }
  g.beginPath(); g.arc(204, 54, 20, 0, 7); g.fill();
  g.fillStyle = '#151e3b';
  g.beginPath(); g.arc(195, 48, 17, 0, 7); g.fill();
  g.fillStyle = '#0c1122';
  g.fillRect(0, 172, 256, 84);
  g.fillRect(20, 134, 46, 40);
  g.fillRect(92, 122, 54, 52);
  g.fillRect(174, 140, 48, 34);
  return tex(c);
}

type UMats = {
  floorOak: THREE.MeshToonMaterial;
  carpet: THREE.MeshToonMaterial;
  wall: THREE.MeshToonMaterial;
  wallS: THREE.MeshToonMaterial;
  tin: THREE.MeshToonMaterial;
  facade: THREE.MeshToonMaterial;
  pharmaWin: THREE.MeshToonMaterial;
  dayWin: THREE.MeshToonMaterial;
  nightWin: THREE.MeshToonMaterial;
  redAwning: THREE.MeshToonMaterial;
  storeSign: THREE.MeshToonMaterial;
  wallChart: THREE.MeshToonMaterial;
  clock: THREE.MeshToonMaterial;
  regKeys: THREE.MeshToonMaterial;
  regTag: THREE.MeshToonMaterial;
  crimson: THREE.MeshToonMaterial;
  crimsonD: THREE.MeshToonMaterial;
  teal: THREE.MeshToonMaterial;
  tealD: THREE.MeshToonMaterial;
  amberGlass: THREE.MeshToonMaterial;
  emeraldGlass: THREE.MeshToonMaterial;
  cobaltGlass: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  chrome: THREE.MeshToonMaterial;
  cream: THREE.MeshToonMaterial;
  rivalPill: THREE.MeshToonMaterial;
  upjohnPill: THREE.MeshToonMaterial;
  pineBoard: THREE.MeshToonMaterial;
  rivalLabel: THREE.MeshToonMaterial;
  upjohnLabel: THREE.MeshToonMaterial;
  crateMat: THREE.MeshToonMaterial;
  blueprint: THREE.MeshToonMaterial;
  peg: THREE.MeshToonMaterial;
  pennant: THREE.MeshToonMaterial;
  workWall: THREE.MeshToonMaterial;
  workFloor: THREE.MeshToonMaterial;
  mistGlow: THREE.MeshToonMaterial;
  bottleDark: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; u: UMats};

export function useSetData(): SetData {
  const base = useMats();
  const u = useMemo<UMats>(() => {
    const r = ramp;
    return {
      floorOak: toon({map: drawWood('#a97343', {planks: 5, seed: 5}), gradientMap: r}),
      carpet: toon({map: paintRunner(), gradientMap: r}),
      wall: toon({map: drawWallpaper(4), gradientMap: r}),
      wallS: toon({map: drawWallpaper(8), gradientMap: r}),
      tin: toon({color: '#d8ccb2', gradientMap: r}),
      facade: toon({map: drawBrick('#8f3e2b', '#c8bba0'), gradientMap: r}),
      pharmaWin: toon({map: paintPharmaWindow(), gradientMap: r}),
      dayWin: toon({map: drawDay(), gradientMap: r}),
      nightWin: toon({map: paintNightWin(), gradientMap: r}),
      redAwning: toon({map: paintRedAwning(), gradientMap: r}),
      storeSign: toon({map: drawPlaque([['UPJOHN PHARMACY', 1.35, '#fbf3e0'], ['KALAMAZOO · 1885', 0.8, '#f6e7b4']], {w: 1024, h: 256, bg: '#b2391f', border: '#241726'}), gradientMap: r}),
      wallChart: toon({map: drawPlaque([['FRIABLE PILL', 1.2, '#b2391f'], ['THUMB TEST', 0.9, '#241726']], {w: 512, h: 512, bg: '#fbf3e0', border: '#241726', inner: '#b2391f'}), gradientMap: r}),
      clock: toon({map: drawClock(), gradientMap: r}),
      regKeys: toon({map: drawRegister(), gradientMap: r}),
      regTag: toon({map: drawTag(), gradientMap: r}),
      crimson: toon({color: '#b2391f', gradientMap: r}),
      crimsonD: toon({color: '#782214', gradientMap: r}),
      teal: toon({color: '#2f6f73', gradientMap: r}),
      tealD: toon({color: '#1e4a4d', gradientMap: r}),
      amberGlass: toon({color: '#a85a1c', gradientMap: r}),
      emeraldGlass: toon({color: '#2b7a5e', gradientMap: r}),
      cobaltGlass: toon({color: '#2b558c', gradientMap: r}),
      brass: toon({color: '#d6a442', gradientMap: r}),
      chrome: toon({color: '#c8d2dc', gradientMap: r}),
      cream: toon({color: '#f7f1e3', gradientMap: r}),
      rivalPill: toon({color: '#3f2c24', gradientMap: r}),
      upjohnPill: toon({color: '#fbf6ea', gradientMap: r}),
      pineBoard: toon({map: paintPinePlank(), gradientMap: r}),
      rivalLabel: toon({map: paintJarLabel('HARD PILLS', 'COATED PASTE', '#e8d8b0', '#241726', false), gradientMap: r}),
      upjohnLabel: toon({map: paintJarLabel('UPJOHN', 'FRIABLE PILL', '#fbf3e0', '#b2391f', true), gradientMap: r}),
      crateMat: toon({map: paintJarLabel('UPJOHN CO.', '10,000 CLINICS', '#c8a068', '#241726', true), gradientMap: r}),
      blueprint: toon({map: paintDrumBlueprint(), gradientMap: r}),
      peg: toon({map: drawPegboard(), gradientMap: r}),
      pennant: toon({map: drawPlaque([['KALAMAZOO', 1.25, '#f6e7b4'], ['MICHIGAN · 1885', 0.85, '#fbf3e0']], {w: 512, h: 256, bg: '#2f6f73', border: '#241726'}), gradientMap: r}),
      workWall: toon({map: drawWood('#7d5636', {planks: 3, seed: 2}), gradientMap: r}),
      workFloor: toon({map: drawWood('#8a5f3b', {planks: 4, seed: 8}), gradientMap: r}),
      mistGlow: toon({color: '#7cd0ff', emissive: '#4aa8e8', emissiveIntensity: 0.45, gradientMap: r}),
      bottleDark: toon({color: '#4e2d18', gradientMap: r}),
    };
  }, []);
  return {base, u};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// ---------- Apothecary jar shelves along left & right walls ----------
const ApothecaryShelves: React.FC<{u: UMats; base: Mats}> = ({u, base}) => {
  const bays = [-9.4, -7.2, -5.0, -2.8];
  const shelfY = [0.45, 1.0, 1.55, 2.1];
  const glassMats = [u.amberGlass, u.emeraldGlass, u.cobaltGlass, u.crimson, u.cream];
  return (
    <group>
      {[-3.62, 3.62].map((x, si) => (
        <group key={si}>
          <M m={base.wood} p={[x + (si === 0 ? -0.26 : 0.26), 1.25, -6.1]} s={[0.04, 2.45, 9.2]} />
          {shelfY.map((y, yi) => (
            <M key={yi} m={base.woodD} p={[x, y, -6.1]} s={[0.56, 0.05, 9.2]} />
          ))}
          {[-10.6, -8.3, -6.1, -3.9, -1.6].map((z, pi) => (
            <M key={pi} m={base.woodD} p={[x, 1.25, z]} s={[0.56, 2.45, 0.07]} />
          ))}
          {bays.map((bz, bi) =>
            shelfY.slice(0, 3).map((y, yi) =>
              [-0.65, -0.22, 0.22, 0.65].map((dz, di) => {
                const gm = glassMats[(bi + yi + di + si) % glassMats.length];
                return (
                  <group key={`${bi}-${yi}-${di}`} position={[x, y + 0.14, bz + dz]}>
                    <M m={gm} g={cyl} p={[0, 0, 0]} s={[0.09, 0.22, 0.09]} />
                    <M m={u.brass} g={cyl} p={[0, 0.13, 0]} s={[0.06, 0.04, 0.06]} />
                  </group>
                );
              }),
            ),
          )}
        </group>
      ))}
    </group>
  );
};

// ---------- Custom Story Prop 1: Hard Marble-Like Pills Tray ([problem]) ----------
const MarblesPillTray: React.FC<{u: UMats; base: Mats; p: V3}> = ({u, base, p}) => (
  <group position={p} rotation={[0, 0.18, 0]}>
    {/* porcelain mortar tray */}
    <M m={u.cream} g={cyl} p={[0, 0.025, 0]} s={[0.24, 0.04, 0.24]} />
    <M m={u.brass} g={cyl} p={[0, 0.046, 0]} s={[0.22, 0.008, 0.22]} />
    {/* rock-hard dark marble pills */}
    {[[-0.08, 0.06, -0.05], [0.02, 0.06, -0.08], [0.09, 0.06, 0.02], [-0.04, 0.06, 0.07], [0.05, 0.06, 0.09], [0, 0.06, 0]].map((pt, i) => (
      <M key={i} m={u.rivalPill} g={sph} p={pt as V3} s={[0.028, 0.028, 0.028]} />
    ))}
    {/* hard-coated rival jar lying beside tray */}
    <group position={[-0.24, 0.06, 0.02]} rotation={[0, 0.3, Math.PI / 2]}>
      <M m={u.amberGlass} g={cyl} p={[0, 0, 0]} s={[0.065, 0.18, 0.065]} />
      <M m={u.rivalLabel} p={[0, 0, 0.064]} s={[0.08, 0.12, 0.01]} />
    </group>
  </group>
);

// ---------- Custom Story Prop 2: Pine Board, Mallet & Two Pills ([hook], [demo], [crush], [end]) ----------
const PineHammerBoard: React.FC<{
  u: UMats;
  base: Mats;
  p: V3;
  ry?: number;
  sc?: number;
  hammerStrike?: number;  // 0 = raised, 1 = striking left rival pill down into plank
  rivalDepth?: number;    // 0 = sitting on surface, 1 = driven into plank like iron nail
  thumbPress?: number;    // 0 = lifted above right pill, 1 = pressed flat
  crumble?: number;       // 0 = intact cream pill, 1 = crumbled powder pile
}> = ({u, base, p, ry = 0, sc = 1, hammerStrike = 0, rivalDepth = 0, thumbPress = 0, crumble = 0}) => {
  // Mallet pivots from right-rear toward left pill [-0.14, 0.065, 0.02]
  const malletTilt = -0.75 + hammerStrike * 0.72;
  const thumbY = 0.20 - thumbPress * 0.135;
  const pillScaleY = Math.max(0.18, 1 - crumble * 0.82);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={sc}>
      {/* Pine board base */}
      <M m={u.pineBoard} p={[0, 0.025, 0]} s={[0.56, 0.05, 0.34]} />
      {/* Rival bottle + Upjohn bottle standing neatly at rear of board */}
      <group position={[-0.18, 0.13, -0.10]}>
        <M m={u.bottleDark} g={cyl} p={[0, 0, 0]} s={[0.048, 0.16, 0.048]} />
        <M m={u.rivalLabel} p={[0, 0, 0.048]} s={[0.06, 0.08, 0.006]} />
        <M m={base.woodD} g={cyl} p={[0, 0.095, 0]} s={[0.032, 0.03, 0.032]} />
      </group>
      <group position={[0.18, 0.13, -0.10]}>
        <M m={u.amberGlass} g={cyl} p={[0, 0, 0]} s={[0.048, 0.16, 0.048]} />
        <M m={u.upjohnLabel} p={[0, 0, 0.048]} s={[0.065, 0.085, 0.006]} />
        <M m={u.brass} g={cyl} p={[0, 0.095, 0]} s={[0.034, 0.032, 0.034]} />
      </group>

      {/* Left spot: Rival hard pill driven straight into the pine like a nail */}
      <M m={u.crimsonD} g={cyl} p={[-0.14, 0.052, 0.04]} s={[0.048, 0.004, 0.048]} />
      <M m={u.rivalPill} g={sph} p={[-0.14, 0.072 - rivalDepth * 0.022, 0.04]} s={[0.024, 0.022, 0.024]} />

      {/* Wooden Mallet hovering/striking left rival pill */}
      <group position={[-0.02, 0.09, 0.04]} rotation={[0, 0, malletTilt]}>
        <M m={base.wood} g={cyl} p={[0.04, 0, 0]} s={[0.016, 0.22, 0.016]} r={[0, 0, Math.PI / 2]} />
        <M m={base.woodD} g={cyl} p={[-0.12, 0.02, 0]} s={[0.042, 0.09, 0.042]} />
        <M m={u.brass} g={cyl} p={[-0.12, 0.065, 0]} s={[0.044, 0.01, 0.044]} />
      </group>

      {/* Right spot: Upjohn friable pill + generous white powder crumble + brass-and-wood thumb stamp */}
      <M m={u.upjohnPill} g={sph} p={[0.14, 0.054 + 0.018 * pillScaleY, 0.04]} s={[0.028 * (1 + crumble * 1.4), 0.022 * pillScaleY, 0.028 * (1 + crumble * 1.4)]} />
      {crumble > 0.1 &&
        [
          [-0.045, 0.018], [0.045, 0.024], [-0.032, -0.036], [0.038, -0.028],
          [0, 0.045], [0.052, -0.004], [-0.05, -0.012], [0.015, 0.035],
        ].map(([dx, dz], i) => (
          <M
            key={i}
            m={u.cream}
            g={sph}
            p={[0.14 + dx * crumble, 0.056 + 0.012 * (1 - crumble), 0.04 + dz * crumble]}
            s={[0.019, 0.012, 0.019]}
          />
        ))}
      {thumbPress > 0.02 && (
        <group position={[0.14, thumbY, 0.04]}>
          {/* Stylized brass-and-wood crusher stamp */}
          <M m={base.wood} g={cyl} p={[0, 0.045, 0]} s={[0.022, 0.08, 0.022]} />
          <M m={u.brass} g={cyl} p={[0, 0, 0]} s={[0.036, 0.02, 0.036]} />
        </group>
      )}
    </group>
  );
};

// ---------- Custom Story Prop 3: Revolving Copper/Oak Pill Drum ([turn], [build]) ----------
const RevolvingPillDrum: React.FC<{u: UMats; base: Mats; p: V3; f: number; k: number}> = ({u, base, p, f, k}) => {
  const spin = f * 0.14;
  return (
    <group position={p}>
      {/* Cast-iron A-frame stand */}
      <M m={base.iron} p={[-0.22, 0.16, 0]} s={[0.04, 0.32, 0.26]} />
      <M m={base.iron} p={[0.22, 0.16, 0]} s={[0.04, 0.32, 0.26]} />
      <M m={base.woodD} p={[0, 0.02, 0]} s={[0.56, 0.04, 0.34]} />
      {/* Tilted rotating copper drum */}
      <group position={[0, 0.24, 0]} rotation={[0.45, 0, spin]}>
        <M m={u.brass} g={cyl} p={[0, 0, 0]} s={[0.22, 0.18, 0.22]} />
        <M m={u.crimsonD} g={cyl} p={[0, 0.095, 0]} s={[0.18, 0.01, 0.18]} />
        {/* Rolling snowball pills inside drum */}
        {[[-0.06, -0.04], [0.05, -0.05], [0, 0.06], [-0.07, 0.05], [0.06, 0.04]].map(([px, pz], i) => (
          <M key={i} m={u.upjohnPill} g={sph} p={[px, 0.09, pz]} s={[0.028 * (0.4 + 0.6 * k), 0.028 * (0.4 + 0.6 * k), 0.028 * (0.4 + 0.6 * k)]} />
        ))}
      </group>
      {/* Fine water atomizer nozzle spraying into drum when k > 0.2 */}
      <M m={u.chrome} g={cyl} p={[0.26, 0.38, 0.05]} s={[0.015, 0.22, 0.015]} r={[0, 0, 0.6]} />
      {k > 0.2 && <M m={u.mistGlow} g={cone} p={[0.12, 0.32, 0.05]} s={[0.09, 0.16, 0.09]} r={[0, 0, 0.85]} sh={false} />}
    </group>
  );
};

// ---------- Custom Story Prop 4: Pharmacy Crate Stack for [spread] ----------
const UpjohnCrateStack: React.FC<{u: UMats; base: Mats; p: V3}> = ({u, base, p}) => (
  <group position={p}>
    <M m={u.crateMat} p={[0, 0.26, 0]} s={[0.85, 0.52, 0.56]} />
    <M m={u.crateMat} p={[-0.22, 0.68, -0.02]} s={[0.45, 0.32, 0.44]} r={[0, 0.12, 0]} />
    <M m={u.pineBoard} p={[0.24, 0.60, 0.04]} s={[0.38, 0.16, 0.36]} r={[0, -0.15, 0]} />
    {[-0.28, -0.16, 0.2].map((dx, i) => (
      <group key={i} position={[dx, 0.94 - (i === 2 ? 0.14 : 0), 0.02]}>
        <M m={u.amberGlass} g={cyl} p={[0, 0, 0]} s={[0.06, 0.18, 0.06]} />
        <M m={u.upjohnLabel} p={[0, 0, 0.06]} s={[0.08, 0.1, 0.008]} />
        <M m={u.brass} g={cyl} p={[0, 0.1, 0]} s={[0.04, 0.03, 0.04]} />
      </group>
    ))}
  </group>
);

const Pendant: React.FC<{u: UMats; base: Mats; p: V3}> = ({u, base, p}) => (
  <group position={p}>
    <M m={base.iron} g={cyl} p={[0, 0.35, 0]} s={[0.01, 0.7, 0.01]} sh={false} rc={false} />
    <M m={u.teal} g={cone} p={[0, 0.08, 0]} s={[0.42, 0.18, 0.42]} sh={false} rc={false} />
    <M m={base.lamp} g={sph} p={[0, -0.03, 0]} s={[0.07, 0.07, 0.07]} sh={false} rc={false} />
  </group>
);

// ---------- Complete Upjohn Pharmacy + Midnight Workshop ----------
const PharmacySet: React.FC<{u: UMats; base: Mats}> = ({u, base}) => {
  const pend: V3[] = [[0, 3.05, -8.2], [0, 3.05, -4.5], [0, 3.15, -1.5]];
  return (
    <group>
      <M m={u.floorOak} g={plane} p={[0, 0, -4]} s={[8.2, 16.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={u.carpet} g={plane} p={[0, 0.008, -3.5]} s={[2.2, 12.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={u.wall} p={[0, 1.85, -12.0]} s={[8.2, 3.7, 0.12]} />
      <M m={u.wallS} p={[-4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={u.wallS} p={[4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={u.wall} p={[-2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={u.wall} p={[2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={u.wall} p={[0, 3.15, 4.0]} s={[2.5, 1.1, 0.12]} />
      <M m={u.tin} g={plane} p={[0, 3.68, -4]} s={[8.2, 16.2, 1]} r={[Math.PI / 2, 0, 0]} sh={false} rc={false} />
      <M m={base.roof} p={[0, 3.8, -4]} s={[8.3, 0.2, 16.4]} sh={false} />
      {[-10, -7, -4, -1, 2].map((z) => (
        <M key={z} m={base.woodD} p={[0, 3.55, z]} s={[8.0, 0.18, 0.22]} sh={false} rc={false} />
      ))}
      {pend.map((p, i) => <Pendant key={i} u={u} base={base} p={p} />)}

      <ApothecaryShelves u={u} base={base} />
      <M m={u.wallChart} p={[-1.6, 2.1, -11.92]} s={[0.9, 1.1, 0.04]} sh={false} />
      <M m={u.clock} g={circ} p={[2.4, 2.2, -11.92]} s={[0.32, 0.32, 1]} sh={false} rc={false} />
      <M m={u.pennant} p={[0, 2.5, -11.92]} s={[1.4, 0.65, 0.04]} sh={false} />

      <group position={[2.52, 0, -4.45]}>
        <M m={base.woodD} p={[0, 0.22, 0]} s={[0.62, 0.44, 2.3]} />
        <M m={u.teal} p={[0, 0.48, 0]} s={[0.66, 0.1, 2.34]} />
      </group>

      <group position={[-2.5, 0, 1.6]}>
        <M m={base.counter} p={[0, 0.45, 0]} s={[1.6, 0.9, 0.72]} />
        <M m={base.counterTop} p={[0, 0.94, 0]} s={[1.7, 0.08, 0.82]} />
        <M m={u.brass} p={[-0.2, 1.08, 0]} s={[0.45, 0.22, 0.38]} />
        <M m={u.regKeys} g={plane} p={[-0.2, 1.22, 0.12]} s={[0.4, 0.14, 1]} r={[-0.5, 0, 0]} sh={false} />
        <M m={u.regTag} g={plane} p={[-0.2, 1.32, 0.02]} s={[0.26, 0.1, 1]} sh={false} />
      </group>

      <group position={[0.35, 0, -8.2]}>
        <M m={base.wood} p={[0, 0.72, 0]} s={[1.42, 0.07, 0.84]} />
        {[[-0.6, -0.34], [0.6, -0.34], [-0.6, 0.34], [0.6, 0.34]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.35, z]} s={[0.08, 0.7, 0.08]} />
        ))}
      </group>

      {[-2.4, 2.4].map((x) => (
        <group key={x}>
          <M m={u.dayWin} g={plane} p={[x, 1.55, 3.93]} r={[0, Math.PI, 0]} s={[1.9, 1.5, 1]} sh={false} rc={false} />
          <M m={u.pharmaWin} g={plane} p={[x, 1.55, 4.19]} s={[1.9, 1.55, 1]} sh={false} rc={false} />
          <M m={u.crimsonD} p={[x, 0.74, 4.21]} s={[2.0, 0.08, 0.12]} />
          <M m={u.crimsonD} p={[x, 2.36, 4.21]} s={[2.0, 0.08, 0.12]} />
        </group>
      ))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.24, 0, 4.08]} rotation={[0, sx * -1.54, 0]}>
          <M m={u.crimsonD} p={[-sx * 0.55, 1.3, 0]} s={[1.1, 2.6, 0.06]} />
          <M m={base.glass} g={plane} p={[-sx * 0.55, 1.48, 0.04]} s={[0.88, 1.55, 1]} sh={false} rc={false} />
        </group>
      ))}

      {[-1, 1].map((sx) => (
        <group key={'f' + sx}>
          <M m={u.facade} p={[sx * 2.65, 2.3, 4.12]} s={[2.9, 4.6, 0.12]} />
          <M m={u.crimson} p={[sx * 2.65, 0.3, 4.21]} s={[2.9, 0.6, 0.1]} />
        </group>
      ))}
      <M m={u.facade} p={[0, 3.6, 4.12]} s={[2.4, 2.0, 0.12]} />
      <M m={base.stone} p={[-3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[0, 4.55, 4.26]} s={[8.4, 0.28, 0.34]} />
      <M m={base.iron} p={[0, 3.68, 4.2]} s={[3.85, 1.0, 0.05]} />
      <M m={u.storeSign} p={[0, 3.68, 4.24]} s={[3.65, 0.88, 0.04]} />
      <M m={u.redAwning} g={plane} p={[0, 2.75, 4.72]} s={[8.1, 1.05, 1]} r={[-0.95, 0, 0]} />
      <M m={u.cream} g={plane} p={[0, 2.32, 5.18]} s={[8.1, 0.24, 1]} sh={false} />

      {/* Midnight Workshop (x = 10..14, z = -1.5..4.0) */}
      <M m={u.workFloor} g={plane} p={[12, 0, 1.2]} s={[4.2, 5.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={u.workWall} p={[12, 1.6, -1.5]} s={[4.2, 3.2, 0.1]} />
      <M m={u.workWall} p={[9.95, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={u.workWall} p={[14.05, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={u.nightWin} g={plane} p={[11.45, 2.0, -1.43]} s={[1.15, 1.05, 1]} sh={false} rc={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[1.25, 0.06, 0.05]} sh={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[0.06, 1.15, 0.05]} sh={false} />
      <M m={u.peg} g={plane} p={[12.95, 1.85, -1.43]} s={[1.6, 1.0, 1]} sh={false} />
      <M m={u.pennant} p={[12.95, 2.6, -1.43]} s={[1.1, 0.45, 0.03]} sh={false} />
      <group position={[11.4, 0, -1.05]}>
        <M m={base.wood} p={[0, 0.86, 0]} s={[2.3, 0.06, 0.7]} />
        {[[-1.05, -0.28], [1.05, -0.28], [-1.05, 0.28], [1.05, 0.28]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.42, z]} s={[0.08, 0.84, 0.08]} />
        ))}
        <M m={u.blueprint} g={plane} p={[-0.2, 0.9, 0.04]} s={[0.62, 0.46, 1]} r={[-Math.PI / 2, 0, 0.08]} sh={false} />
        <M m={base.woodD} p={[0.08, 0.98, -0.12]} s={[0.56, 0.03, 0.4]} r={[0.62, 0, 0]} />
        <M m={u.blueprint} g={plane} p={[0.08, 1.0, -0.1]} s={[0.52, 0.36, 1]} r={[-0.95, 0, 0]} sh={false} />
        <M m={base.iron} g={cyl} p={[-0.85, 0.92, -0.18]} s={[0.1, 0.04, 0.1]} />
        <M m={base.iron} g={cyl} p={[-0.85, 1.16, -0.18]} s={[0.015, 0.46, 0.015]} />
        <M m={u.teal} g={cone} p={[-0.74, 1.34, -0.14]} s={[0.24, 0.14, 0.24]} r={[0.3, 0, -0.5]} sh={false} />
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
  const {u, base} = d;

  // Revolving drum buildup in [turn] / [build]
  const buildK = sh.name === 'turn' ? 0.1 : sh.name === 'build' ? Math.min(1, sh.lf / 55) : 1;

  // Demo & Crush animations on [0.35, 0.755, -8.2]
  let hammerStrike = 0, rivalDepth = 0, thumbPress = 0, crumble = 0;
  if (sh.name === 'hook') {
    const t = sh.t;
    hammerStrike = pop(t * 2.5);
    rivalDepth = t > 0.35 ? 1 : 0;
  } else if (sh.name === 'crush') {
    const kHam = W('crush', 'hammer.');
    const kUpj = W('crush', "Upjohn's");
    hammerStrike = sh.lf < kUpj ? Math.min(1, Math.max(0, (sh.lf - kHam + 6) / 14)) : 0;
    rivalDepth = sh.lf >= kHam ? 1 : 0;
    const tThumb = Math.max(0, Math.min(1, (sh.lf - kUpj + 4) / 24));
    thumbPress = tThumb > 0 ? ease(Math.min(1, tThumb * 1.4)) : 0;
    crumble = tThumb > 0.35 ? ease(Math.min(1, (tThumb - 0.35) / 0.65)) : 0;
  }

  return (
    <>
      <PharmacySet u={u} base={base} />
      <Town tod={tod} />
      <StreetClock hours={st.clock} />
      {st.cars.map((c, i) => <Car key={i} c={c} />)}

      {(sh.name === 'hook' || sh.name === 'mock') && (
        <PineHammerBoard u={u} base={base} p={[0, 0.01, -4.1]} hammerStrike={hammerStrike} rivalDepth={rivalDepth} />
      )}
      {sh.name === 'problem' && <MarblesPillTray u={u} base={base} p={[0, 0.01, -4.15]} />}
      {sh.name === 'end' && (
        <PineHammerBoard u={u} base={base} p={[0, 0.01, -4.1]} sc={1.0} hammerStrike={0.15} rivalDepth={1} thumbPress={0.85} crumble={1} />
      )}

      {(sh.name === 'turn' || sh.name === 'build') && (
        <RevolvingPillDrum u={u} base={base} p={[12.15, 0.89, -0.98]} f={f} k={buildK} />
      )}

      {(sh.name === 'demo' || sh.name === 'crush') && (
        <PineHammerBoard
          u={u}
          base={base}
          p={[0.35, 0.755, -8.2]}
          ry={0.15}
          sc={1.25}
          hammerStrike={hammerStrike}
          rivalDepth={rivalDepth}
          thumbPress={thumbPress}
          crumble={crumble}
        />
      )}

      {sh.name === 'spread' && <UpjohnCrateStack u={u} base={base} p={[6.3, 0, 5.75]} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
