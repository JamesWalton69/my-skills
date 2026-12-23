// Set, props & textures for 04_bowser:
//   - Jake Gumper's Grocery (x = -4.1..4.1, z = -12..4.12) with checkerboard tile floor, stocked shelves, burlap sacks, demo table
//   - Frozen Dawn Workshop Cellar (x = 10..14, z = -1.5..4.0) with frosty winter window, marble-valve blueprint, practical lamp
//   - Downtown Street (Town, Cars, FIVE & DIME at -25.4..-20)
//   - Hero Props: OpenKeroseneBarrel, CupboardPumpDemo, MarblePumpCutaway, BowserCurbStation
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {
  drawBarrelEnd,
  drawBrick,
  drawBurlap,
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
  voice: '04_bowser/voice.wav',
  bed: '04_bowser/bed.wav',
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

function paintGroceryWindow() {
  const c = cv(256, 208), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 208);
  gr.addColorStop(0, '#5a4326');
  gr.addColorStop(1, '#261c12');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 208);
  g.fillStyle = '#3f6a4a';
  g.fillRect(0, 150, 256, 58);
  g.fillStyle = '#f2e3c0';
  g.fillRect(0, 144, 256, 8);
  // Display barrels & kerosene tins
  const cols = ['#c8432a', '#e8b64a', '#2f6f73', '#a85a1c'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = cols[i];
    g.fillRect(28 + i * 54, 96, 36, 46);
    g.lineWidth = 3;
    g.strokeStyle = INK;
    g.strokeRect(28 + i * 54, 96, 36, 46);
  }
  g.fillStyle = '#fbf3e0';
  g.font = `900 19px ${FONT}`;
  g.textAlign = 'center';
  g.fillText("GUMPER'S GROCERY", 128, 28);
  g.font = `900 14px ${FONT}`;
  g.fillText('FLOUR · OILS · FORT WAYNE', 128, 48);
  return tex(c);
}

function paintGreenAwning() {
  const c = cv(512, 128), g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 === 0 ? '#2e6a4a' : '#fbf3e0';
    g.fillRect(i * 32, 0, 32, 128);
  }
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(0, 96, 512, 32);
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.strokeRect(2, 2, 508, 124);
  return tex(c);
}

function paintWinterWin() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#162848');
  gr.addColorStop(1, '#3a5d8a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  // Frosty snow crystals + white backyard well silhouette
  g.fillStyle = '#e8f4ff';
  for (let i = 0; i < 16; i++) {
    g.beginPath();
    g.arc(((i * 73) % 230) + 12, ((i * 59) % 160) + 12, 2.5 + (i % 2), 0, 7);
    g.fill();
  }
  g.fillStyle = '#d8e8f8';
  g.fillRect(0, 185, 256, 71);
  // Silo well roof silhouette
  g.fillStyle = '#241726';
  g.fillRect(102, 146, 52, 42);
  g.beginPath();
  g.moveTo(92, 134);
  g.lineTo(128, 108);
  g.lineTo(164, 134);
  g.closePath();
  g.fill();
  return tex(c);
}

function paintMarbleBlueprint() {
  const c = cv(512, 384), g = c.getContext('2d')!;
  g.fillStyle = '#1b4a82';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(220,242,255,0.22)';
  g.lineWidth = 1.5;
  for (let x = 24; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 24; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#ffffff';
  g.lineWidth = 5;
  // Vertical cylinder + two marble check spheres inside
  g.strokeRect(195, 78, 122, 224);
  g.beginPath(); g.arc(256, 178, 24, 0, 7); g.stroke();
  g.beginPath(); g.arc(256, 252, 24, 0, 7); g.stroke();
  g.fillStyle = '#eaf6ff';
  g.font = `900 22px ${FONT}`;
  g.fillText('BOWSER MARBLE VALVE · 1885', 22, 34);
  g.font = `900 15px ${FONT}`;
  g.fillText('ONE-WAY SEALING CHECK VALVES', 22, 360);
  g.lineWidth = 6;
  g.strokeRect(4, 4, 504, 376);
  return tex(c);
}

type BMats = {
  floorTile: THREE.MeshToonMaterial;
  wall: THREE.MeshToonMaterial;
  wallS: THREE.MeshToonMaterial;
  tin: THREE.MeshToonMaterial;
  facade: THREE.MeshToonMaterial;
  grocWin: THREE.MeshToonMaterial;
  dayWin: THREE.MeshToonMaterial;
  winterWin: THREE.MeshToonMaterial;
  greenAwning: THREE.MeshToonMaterial;
  storeSign: THREE.MeshToonMaterial;
  wallChart: THREE.MeshToonMaterial;
  clock: THREE.MeshToonMaterial;
  regKeys: THREE.MeshToonMaterial;
  regTag: THREE.MeshToonMaterial;
  green: THREE.MeshToonMaterial;
  greenD: THREE.MeshToonMaterial;
  pumpRed: THREE.MeshToonMaterial;
  pumpRedD: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  chrome: THREE.MeshToonMaterial;
  cream: THREE.MeshToonMaterial;
  walnutPad: THREE.MeshToonMaterial;
  marbleAmber: THREE.MeshToonMaterial;
  gumperIndoor: THREE.MeshToonMaterial;
  glassClear: THREE.MeshToonMaterial;
  marbleGlow: THREE.MeshToonMaterial;
  oilAmber: THREE.MeshToonMaterial;
  barrelOak: THREE.MeshToonMaterial;
  barrelTop: THREE.MeshToonMaterial;
  burlap: THREE.MeshToonMaterial;
  pumpLabel: THREE.MeshToonMaterial;
  gallonGauge: THREE.MeshToonMaterial;
  blueprint: THREE.MeshToonMaterial;
  peg: THREE.MeshToonMaterial;
  pennant: THREE.MeshToonMaterial;
  workWall: THREE.MeshToonMaterial;
  workFloor: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; bm: BMats};

export function useSetData(): SetData {
  const base = useMats();
  const bm = useMemo<BMats>(() => {
    const r = ramp;
    const tiles = drawTiles();
    tiles.repeat.set(6, 12);
    return {
      floorTile: toon({map: tiles, gradientMap: r}),
      wall: toon({map: drawWallpaper(4), gradientMap: r}),
      wallS: toon({map: drawWallpaper(8), gradientMap: r}),
      tin: toon({color: '#dfd4ba', gradientMap: r}),
      facade: toon({map: drawBrick('#b24b2e', '#d6c8ad'), gradientMap: r}),
      grocWin: toon({map: paintGroceryWindow(), gradientMap: r}),
      dayWin: toon({map: drawDay(), gradientMap: r}),
      winterWin: toon({map: paintWinterWin(), gradientMap: r}),
      greenAwning: toon({map: paintGreenAwning(), gradientMap: r}),
      storeSign: toon({map: drawPlaque([["GUMPER'S GROCERY", 1.35, '#fbf3e0'], ['FORT WAYNE · 1885', 0.8, '#f6e7b4']], {w: 1024, h: 256, bg: '#2e6a4a', border: '#241726'}), gradientMap: r}),
      wallChart: toon({map: drawPlaque([['KEROSENE', 1.2, '#b2391f'], ['NO SPILLS', 0.9, '#241726']], {w: 512, h: 512, bg: '#fbf3e0', border: '#241726', inner: '#2e6a4a'}), gradientMap: r}),
      clock: toon({map: drawClock(), gradientMap: r}),
      regKeys: toon({map: drawRegister(), gradientMap: r}),
      regTag: toon({map: drawTag(), gradientMap: r}),
      green: toon({color: '#2e6a4a', gradientMap: r}),
      greenD: toon({color: '#1e4630', gradientMap: r}),
      pumpRed: toon({color: '#c8432a', gradientMap: r}),
      pumpRedD: toon({color: '#882414', gradientMap: r}),
      brass: toon({color: '#dca944', gradientMap: r}),
      chrome: toon({color: '#ccd6df', gradientMap: r}),
      cream: toon({color: '#f7f1e3', gradientMap: r}),
      walnutPad: toon({color: '#3c2214', gradientMap: r}),
      marbleAmber: toon({color: '#d97a16', emissive: '#592900', emissiveIntensity: 0.14, gradientMap: r}),
      gumperIndoor: toon({map: drawPlaque([["GUMPER'S GROCERY", 1.15, '#fbf3e0'], ['FLOUR · KEROSENE', 0.85, '#f6e7b4']], {w: 512, h: 256, bg: '#2e6a4a', border: '#241726'}), gradientMap: r}),
      glassClear: toon({color: '#5fa4c7', transparent: true, opacity: 0.24, gradientMap: r}),
      marbleGlow: toon({color: '#0d7cc4', emissive: '#053159', emissiveIntensity: 0.16, gradientMap: r}),
      oilAmber: toon({color: '#d48622', gradientMap: r}),
      barrelOak: toon({map: drawWood('#9c6638', {planks: 6, vertical: true, seed: 4}), gradientMap: r}),
      barrelTop: toon({map: drawBarrelEnd(), gradientMap: r}),
      burlap: toon({map: drawBurlap(), gradientMap: r}),
      pumpLabel: toon({map: drawPlaque([['S.F. BOWSER', 1.25, '#fbf3e0'], ['UNIT NO. 1', 0.9, '#f6e7b4']], {w: 512, h: 256, bg: '#c8432a', border: '#241726'}), gradientMap: r}),
      gallonGauge: toon({map: drawPlaque([['1 GAL', 1.2, '#241726'], ['BOWSER PUMP', 0.85, '#c8432a']], {w: 256, h: 256, bg: '#fbf3e0', border: '#241726'}), gradientMap: r}),
      blueprint: toon({map: paintMarbleBlueprint(), gradientMap: r}),
      peg: toon({map: drawPegboard(), gradientMap: r}),
      pennant: toon({map: drawPlaque([['FORT WAYNE', 1.25, '#f6e7b4'], ['BOWSER SHOP', 0.85, '#fbf3e0']], {w: 512, h: 256, bg: '#2e6a4a', border: '#241726'}), gradientMap: r}),
      workWall: toon({map: drawWood('#7d5636', {planks: 3, seed: 9}), gradientMap: r}),
      workFloor: toon({map: drawWood('#8a5f3b', {planks: 4, seed: 11}), gradientMap: r}),
    };
  }, []);
  return {base, bm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// ---------- Grocery shelves with cans, flour sacks, dry goods ----------
const GroceryShelves: React.FC<{bm: BMats; base: Mats}> = ({bm, base}) => {
  const bays = [-9.4, -7.2, -5.0, -2.8];
  const shelfY = [0.45, 1.0, 1.55, 2.1];
  const canMats = [bm.pumpRed, bm.green, bm.oilAmber, bm.brass, bm.cream];
  return (
    <group>
      {[-3.62, 3.62].map((x, si) => (
        <group key={si}>
          <M m={base.wood} p={[x + (si === 0 ? -0.26 : 0.26), 1.25, -6.1]} s={[0.04, 2.45, 9.2]} />
          {shelfY.map((y, yi) => <M key={yi} m={base.woodD} p={[x, y, -6.1]} s={[0.56, 0.05, 9.2]} />)}
          {[-10.6, -8.3, -6.1, -3.9, -1.6].map((z, pi) => <M key={pi} m={base.woodD} p={[x, 1.25, z]} s={[0.56, 2.45, 0.07]} />)}
          {bays.map((bz, bi) =>
            shelfY.slice(0, 3).map((y, yi) =>
              [-0.62, -0.2, 0.22, 0.62].map((dz, di) => (
                <M
                  key={`${bi}-${yi}-${di}`}
                  m={canMats[(bi + yi + di + si) % canMats.length]}
                  g={cyl}
                  p={[x, y + 0.13, bz + dz]}
                  s={[0.1, 0.2, 0.1]}
                />
              )),
            ),
          )}
        </group>
      ))}
    </group>
  );
};

// ---------- Custom Story Prop 1: Open Kerosene Barrel + Crooked Funnel Spill ([problem]) ----------
const OpenKeroseneBarrel: React.FC<{bm: BMats; base: Mats; p: V3}> = ({bm, base, p}) => (
  <group position={p} rotation={[0, 0.22, 0]}>
    {/* Barrel body */}
    <M m={bm.barrelOak} g={cyl} p={[-0.08, 0.22, 0]} s={[0.18, 0.44, 0.18]} />
    {[0.08, 0.22, 0.36].map((y) => (
      <M key={y} m={base.iron} g={cyl} p={[-0.08, y, 0]} s={[0.188, 0.024, 0.188]} />
    ))}
    <M m={bm.oilAmber} g={cyl} p={[-0.08, 0.43, 0]} s={[0.16, 0.02, 0.16]} />
    {/* Shiny spilled kerosene puddle + tipped silver funnel & scoop */}
    <M m={bm.oilAmber} g={cyl} p={[0.18, 0.008, 0.08]} s={[0.22, 0.012, 0.16]} />
    <M m={bm.chrome} g={cone} p={[0.18, 0.065, 0.08]} s={[0.07, 0.12, 0.07]} r={[0.45, 0.2, 1.35]} />
    <M m={bm.chrome} g={cyl} p={[0.25, 0.04, -0.08]} s={[0.045, 0.09, 0.045]} r={[Math.PI / 2, 0, 0.5]} />
  </group>
);

// ---------- Custom Story Prop 2: Bowser Grocery Cupboard + Marble Valve Demo ([hook], [deal], [end]) ----------
const CupboardPumpDemo: React.FC<{bm: BMats; base: Mats; p: V3; f: number; flour?: boolean; sc?: number; ry?: number}> = ({
  bm, base, p, f, flour = false, sc = 1, ry = 0,
}) => {
  const stroke = 0.5 + 0.5 * Math.sin(f * 0.18);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={sc}>
      {/* Upright wooden grocery oil cabinet */}
      <M m={base.wood} p={[0, 0.22, 0]} s={[0.38, 0.44, 0.28]} />
      <M m={bm.pumpLabel} p={[0, 0.24, 0.145]} s={[0.28, 0.14, 0.01]} />
      {/* Top brass pump stand & plunger handle */}
      <M m={bm.brass} g={cyl} p={[0, 0.52, 0]} s={[0.055, 0.22, 0.055]} />
      {/* Clear cutaway side window housing the two cyan glass marbles */}
      <M m={bm.glassClear} g={cyl} p={[0.12, 0.48, 0.08]} s={[0.048, 0.18, 0.048]} />
      <M m={bm.marbleGlow} g={sph} p={[0.12, 0.42 + stroke * 0.035, 0.08]} s={[0.026, 0.026, 0.026]} />
      <M m={bm.marbleGlow} g={sph} p={[0.12, 0.52 + (1 - stroke) * 0.025, 0.08]} s={[0.026, 0.026, 0.026]} />
      {/* Animated vertical pump rod & wooden grip */}
      <M m={bm.chrome} g={cyl} p={[0, 0.62 + stroke * 0.08, 0]} s={[0.018, 0.18, 0.018]} />
      <M m={base.woodD} g={cyl} p={[0, 0.71 + stroke * 0.08, 0]} s={[0.022, 0.16, 0.022]} r={[0, 0, Math.PI / 2]} />
      {/* Spout nozzle */}
      <M m={bm.brass} g={cyl} p={[-0.14, 0.52, 0]} s={[0.018, 0.18, 0.018]} r={[0, 0, 1.1]} />
      {/* Burlap flour sacks alongside unit #1 when in Gumper's grocery */}
      {flour && (
        <group position={[-0.32, 0, 0.02]}>
          <M m={bm.burlap} g={sph} p={[0, 0.16, 0]} s={[0.15, 0.18, 0.13]} />
          <M m={bm.burlap} g={sph} p={[0.08, 0.13, -0.1]} s={[0.13, 0.15, 0.11]} />
        </group>
      )}
    </group>
  );
};

// ---------- Custom Story Prop 2b: Bowser Sealed-Pump Sketch on Shop Easel ([mock]) ----------
const BowserSketchEasel: React.FC<{bm: BMats; base: Mats; p: V3}> = ({bm, base, p}) => (
  <group position={p} rotation={[0, 0.15, 0]}>
    <M m={base.woodD} p={[-0.22, 0.34, 0.06]} s={[0.04, 0.7, 0.04]} r={[0.16, 0, -0.18]} />
    <M m={base.woodD} p={[0.22, 0.34, 0.06]} s={[0.04, 0.7, 0.04]} r={[0.16, 0, 0.18]} />
    <M m={base.woodD} p={[0, 0.34, -0.16]} s={[0.04, 0.7, 0.04]} r={[-0.28, 0, 0]} />
    <M m={base.wood} p={[0, 0.48, 0.03]} s={[0.56, 0.42, 0.03]} r={[-0.18, 0, 0]} />
    <M m={bm.blueprint} g={plane} p={[0, 0.48, 0.05]} s={[0.5, 0.36, 1]} r={[-0.18, 0, 0]} sh={false} />
  </group>
);

// ---------- Custom Story Prop 3: Cellar Glass-Marble Valve Cutaway ([turn], [build]) ----------
const MarblePumpCutaway: React.FC<{bm: BMats; base: Mats; p: V3; f: number}> = ({bm, base, p, f}) => {
  const stroke = 0.5 + 0.5 * Math.sin(f * 0.22);
  const up = stroke > 0.5 ? (stroke - 0.5) * 2 : 0;
  return (
    <group position={p}>
      {/* Rich dark oiled walnut pad so glass & marbles contrast sharply without glare */}
      <M m={bm.walnutPad} p={[0, 0.02, 0]} s={[0.56, 0.04, 0.38]} />
      <M m={bm.brass} g={cyl} p={[0, 0.06, 0]} s={[0.17, 0.04, 0.17]} />
      {/* Bronze cutaway cage ribs & dark rear half-shield */}
      {[-2.2, 0, 2.2].map((ang, i) => (
        <M key={i} m={base.iron} g={cyl} p={[Math.sin(ang) * 0.145, 0.24, Math.cos(ang) * 0.145]} s={[0.014, 0.32, 0.014]} />
      ))}
      <M m={bm.brass} g={cyl} p={[0, 0.4, 0]} s={[0.165, 0.03, 0.165]} />
      {/* Cool translucent crystal tube */}
      <M m={bm.glassClear} g={cyl} p={[0, 0.24, 0]} s={[0.135, 0.3, 0.135]} sh={false} />
      {/* Lower & upper brass valve seats */}
      <M m={bm.brass} g={cyl} p={[0, 0.13, 0]} s={[0.115, 0.018, 0.115]} />
      <M m={bm.brass} g={cyl} p={[0, 0.24, 0]} s={[0.115, 0.018, 0.115]} />
      {/* Dark iron plunger stem inside + sapphire & amber-gold glass marbles */}
      <M m={bm.marbleGlow} g={sph} p={[0, 0.155 + up * 0.036, 0]} s={[0.046, 0.046, 0.046]} />
      <M m={bm.marbleAmber} g={sph} p={[0, 0.265 + (1 - up) * 0.03, 0]} s={[0.046, 0.046, 0.046]} />
      {/* Wooden hand plunger piston */}
      <M m={base.iron} g={cyl} p={[0, 0.36 + stroke * 0.1, 0]} s={[0.022, 0.25, 0.022]} />
      <M m={bm.brass} g={cyl} p={[0, 0.29 + stroke * 0.06, 0]} s={[0.08, 0.02, 0.08]} />
      <M m={bm.walnutPad} g={cyl} p={[0, 0.49 + stroke * 0.1, 0]} s={[0.03, 0.22, 0.03]} r={[0, 0, Math.PI / 2]} />
    </group>
  );
};

// ---------- Custom Story Prop 4: Golden-Hour Curbside Crimson Bowser Pump ([spread]) ----------
const BowserCurbStation: React.FC<{bm: BMats; base: Mats; p: V3}> = ({bm, base, p}) => (
  <group position={p}>
    {/* Concrete plinth */}
    <M m={base.stone} p={[0, 0.05, 0]} s={[0.65, 0.1, 0.5]} />
    {/* Tall crimson Bowser column */}
    <M m={bm.pumpRed} p={[0, 0.65, 0]} s={[0.42, 1.15, 0.36]} />
    <M m={bm.pumpRedD} p={[0, 1.25, 0]} s={[0.48, 0.08, 0.42]} />
    {/* Illuminated milk-glass globe top */}
    <M m={bm.cream} g={sph} p={[0, 1.44, 0]} s={[0.16, 0.18, 0.16]} />
    {/* Brass gallon dial & hose arm */}
    <M m={bm.gallonGauge} g={plane} p={[0, 0.92, 0.185]} s={[0.26, 0.26, 1]} sh={false} />
    <M m={bm.pumpLabel} g={plane} p={[0, 0.44, 0.185]} s={[0.32, 0.16, 1]} sh={false} />
    <M m={base.iron} g={cyl} p={[0.26, 0.72, 0]} s={[0.022, 0.55, 0.022]} r={[0, 0, 0.25]} />
    <M m={bm.brass} g={cyl} p={[0.32, 0.96, 0.04]} s={[0.026, 0.16, 0.026]} r={[0, 0, 0.7]} />
  </group>
);

const Pendant: React.FC<{bm: BMats; base: Mats; p: V3}> = ({bm, base, p}) => (
  <group position={p}>
    <M m={base.iron} g={cyl} p={[0, 0.35, 0]} s={[0.01, 0.7, 0.01]} sh={false} rc={false} />
    <M m={bm.green} g={cone} p={[0, 0.08, 0]} s={[0.42, 0.18, 0.42]} sh={false} rc={false} />
    <M m={base.lamp} g={sph} p={[0, -0.03, 0]} s={[0.07, 0.07, 0.07]} sh={false} rc={false} />
  </group>
);

// ---------- Complete Gumper's Grocery + Frozen Dawn Cellar ----------
const GrocerSet: React.FC<{bm: BMats; base: Mats; isGumper: boolean}> = ({bm, base, isGumper}) => {
  const pend: V3[] = [[0, 3.05, -8.2], [0, 3.05, -4.5], [0, 3.15, -1.5]];
  return (
    <group>
      <M m={bm.floorTile} g={plane} p={[0, 0, -4]} s={[8.2, 16.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={bm.wall} p={[0, 1.85, -12.0]} s={[8.2, 3.7, 0.12]} />
      <M m={bm.wallS} p={[-4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={bm.wallS} p={[4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={bm.wall} p={[-2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={bm.wall} p={[2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={bm.wall} p={[0, 3.15, 4.0]} s={[2.5, 1.1, 0.12]} />
      <M m={bm.tin} g={plane} p={[0, 3.68, -4]} s={[8.2, 16.2, 1]} r={[Math.PI / 2, 0, 0]} sh={false} rc={false} />
      <M m={base.roof} p={[0, 3.8, -4]} s={[8.3, 0.2, 16.4]} sh={false} />
      {[-10, -7, -4, -1, 2].map((z) => (
        <M key={z} m={base.woodD} p={[0, 3.55, z]} s={[8.0, 0.18, 0.22]} sh={false} rc={false} />
      ))}
      {pend.map((p, i) => <Pendant key={i} bm={bm} base={base} p={p} />)}

      <GroceryShelves bm={bm} base={base} />
      <M m={bm.wallChart} p={[-1.6, 2.1, -11.92]} s={[0.9, 1.1, 0.04]} sh={false} />
      <M m={bm.clock} g={circ} p={[2.4, 2.2, -11.92]} s={[0.32, 0.32, 1]} sh={false} rc={false} />
      <M m={isGumper ? bm.gumperIndoor : bm.pennant} p={[0, 2.5, -11.92]} s={[1.45, 0.68, 0.04]} sh={false} />

      <group position={[2.52, 0, -4.45]}>
        <M m={base.woodD} p={[0, 0.22, 0]} s={[0.62, 0.44, 2.3]} />
        <M m={bm.green} p={[0, 0.48, 0]} s={[0.66, 0.1, 2.34]} />
      </group>

      <group position={[-2.5, 0, 1.6]}>
        <M m={base.counter} p={[0, 0.45, 0]} s={[1.6, 0.9, 0.72]} />
        <M m={base.counterTop} p={[0, 0.94, 0]} s={[1.7, 0.08, 0.82]} />
        <M m={bm.brass} p={[-0.2, 1.08, 0]} s={[0.45, 0.22, 0.38]} />
        <M m={bm.regKeys} g={plane} p={[-0.2, 1.22, 0.12]} s={[0.4, 0.14, 1]} r={[-0.5, 0, 0]} sh={false} />
        <M m={bm.regTag} g={plane} p={[-0.2, 1.32, 0.02]} s={[0.26, 0.1, 1]} sh={false} />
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
          <M m={bm.dayWin} g={plane} p={[x, 1.55, 3.93]} r={[0, Math.PI, 0]} s={[1.9, 1.5, 1]} sh={false} rc={false} />
          <M m={bm.grocWin} g={plane} p={[x, 1.55, 4.19]} s={[1.9, 1.55, 1]} sh={false} rc={false} />
          <M m={bm.greenD} p={[x, 0.74, 4.21]} s={[2.0, 0.08, 0.12]} />
          <M m={bm.greenD} p={[x, 2.36, 4.21]} s={[2.0, 0.08, 0.12]} />
        </group>
      ))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.24, 0, 4.08]} rotation={[0, sx * -1.54, 0]}>
          <M m={bm.greenD} p={[-sx * 0.55, 1.3, 0]} s={[1.1, 2.6, 0.06]} />
          <M m={base.glass} g={plane} p={[-sx * 0.55, 1.48, 0.04]} s={[0.88, 1.55, 1]} sh={false} rc={false} />
        </group>
      ))}

      {[-1, 1].map((sx) => (
        <group key={'f' + sx}>
          <M m={bm.facade} p={[sx * 2.65, 2.3, 4.12]} s={[2.9, 4.6, 0.12]} />
          <M m={bm.green} p={[sx * 2.65, 0.3, 4.21]} s={[2.9, 0.6, 0.1]} />
        </group>
      ))}
      <M m={bm.facade} p={[0, 3.6, 4.12]} s={[2.4, 2.0, 0.12]} />
      <M m={base.stone} p={[-3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[0, 4.55, 4.26]} s={[8.4, 0.28, 0.34]} />
      <M m={base.iron} p={[0, 3.68, 4.2]} s={[3.85, 1.0, 0.05]} />
      <M m={bm.storeSign} p={[0, 3.68, 4.24]} s={[3.65, 0.88, 0.04]} />
      <M m={bm.greenAwning} g={plane} p={[0, 2.75, 4.72]} s={[8.1, 1.05, 1]} r={[-0.95, 0, 0]} />
      <M m={bm.cream} g={plane} p={[0, 2.32, 5.18]} s={[8.1, 0.24, 1]} sh={false} />

      {/* Frozen Dawn Cellar Workshop (x = 10..14, z = -1.5..4.0) */}
      <M m={bm.workFloor} g={plane} p={[12, 0, 1.2]} s={[4.2, 5.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={bm.workWall} p={[12, 1.6, -1.5]} s={[4.2, 3.2, 0.1]} />
      <M m={bm.workWall} p={[9.95, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={bm.workWall} p={[14.05, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={bm.winterWin} g={plane} p={[11.45, 2.0, -1.43]} s={[1.15, 1.05, 1]} sh={false} rc={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[1.25, 0.06, 0.05]} sh={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[0.06, 1.15, 0.05]} sh={false} />
      <M m={bm.peg} g={plane} p={[12.95, 1.85, -1.43]} s={[1.6, 1.0, 1]} sh={false} />
      <M m={bm.pennant} p={[12.95, 2.6, -1.43]} s={[1.1, 0.45, 0.03]} sh={false} />
      <group position={[11.4, 0, -1.05]}>
        <M m={base.wood} p={[0, 0.86, 0]} s={[2.3, 0.06, 0.7]} />
        {[[-1.05, -0.28], [1.05, -0.28], [-1.05, 0.28], [1.05, 0.28]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.42, z]} s={[0.08, 0.84, 0.08]} />
        ))}
        <M m={bm.blueprint} g={plane} p={[-0.2, 0.9, 0.04]} s={[0.62, 0.46, 1]} r={[-Math.PI / 2, 0, 0.08]} sh={false} />
        <M m={base.woodD} p={[0.22, 0.98, -0.12]} s={[0.56, 0.03, 0.4]} r={[0.62, 0, 0]} />
        <M m={bm.blueprint} g={plane} p={[0.22, 1.0, -0.1]} s={[0.52, 0.36, 1]} r={[-0.95, 0, 0]} sh={false} />
        <M m={base.iron} g={cyl} p={[-0.85, 0.92, -0.18]} s={[0.1, 0.04, 0.1]} />
        <M m={base.iron} g={cyl} p={[-0.85, 1.16, -0.18]} s={[0.015, 0.46, 0.015]} />
        <M m={bm.green} g={cone} p={[-0.74, 1.34, -0.14]} s={[0.24, 0.14, 0.24]} r={[0.3, 0, -0.5]} sh={false} />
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
  const {bm, base} = d;
  const isGumper = sh.name === 'problem' || sh.name === 'mock' || sh.name === 'deal';
  return (
    <>
      <GrocerSet bm={bm} base={base} isGumper={isGumper} />
      <Town tod={tod} />
      <StreetClock hours={st.clock} />
      {st.cars.map((c, i) => <Car key={i} c={c} />)}

      {sh.name === 'hook' && (
        <CupboardPumpDemo bm={bm} base={base} p={[0, 0.01, -4.1]} f={f} />
      )}
      {sh.name === 'mock' && <BowserSketchEasel bm={bm} base={base} p={[0, 0.01, -4.1]} />}
      {sh.name === 'problem' && <OpenKeroseneBarrel bm={bm} base={base} p={[0, 0.01, -4.15]} />}
      {sh.name === 'end' && (
        <CupboardPumpDemo bm={bm} base={base} p={[0, 0.01, -4.1]} f={f} flour sc={0.95} ry={0.18} />
      )}

      {(sh.name === 'turn' || sh.name === 'build') && (
        <MarblePumpCutaway bm={bm} base={base} p={[12.15, 0.89, -0.98]} f={f} />
      )}

      {sh.name === 'deal' && (
        <CupboardPumpDemo bm={bm} base={base} p={[0.35, 0.755, -8.2]} f={f} flour sc={1.05} />
      )}

      {sh.name === 'spread' && <BowserCurbStation bm={bm} base={base} p={[4.55, 0, 5.95]} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
