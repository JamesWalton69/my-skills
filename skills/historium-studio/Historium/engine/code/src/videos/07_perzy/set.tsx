// Set, props & textures for 07_perzy v2 (Vienna Surgical Theatre -> Brick Glass Kiln -> Snowy St. Stephen's Square).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawBrick, drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '07_perzy/voice.wav',
  bed: '07_perzy/bed.wav',
};

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const sph = new THREE.SphereGeometry(1, 20, 16);
const plane = new THREE.PlaneGeometry(1, 1);
const circ = new THREE.CircleGeometry(1, 24);
const cone = new THREE.CylinderGeometry(0.08, 1, 1, 6);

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

// Custom clinic tiles (emerald slate & cream stone - zero blue grocery checker)
function paintClinicTiles() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#314f4c';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#203634';
  g.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  const t = tex(c, true);
  t.repeat.set(5, 5);
  return t;
}

// Custom pale-sage clinical plaster paneling
function paintClinicWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#dce6df';
  g.fillRect(0, 0, 256, 150);
  g.fillStyle = '#8fa89b';
  g.fillRect(0, 150, 256, 106);
  g.fillStyle = '#627d70';
  g.fillRect(0, 146, 256, 8);
  const t = tex(c, true);
  t.repeat.set(4, 1);
  return t;
}

// Snowy Vienna cobblestone courtyard texture
function paintSnowCobbles() {
  const c = cv(512, 512), g = c.getContext('2d')!;
  g.fillStyle = '#585c68';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#3f434e';
  g.lineWidth = 3;
  for (let y = 0; y < 512; y += 32) {
    const off = (y / 32) % 2 === 0 ? 0 : 24;
    for (let x = -24; x < 512; x += 48) {
      g.strokeRect(x + off, y, 48, 32);
    }
  }
  for (let i = 0; i < 300; i++) {
    const x = hash(i * 1.7) * 512, y = hash(i * 3.1) * 512, r = 12 + hash(i + 8) * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(244,248,255,0.82)');
    gr.addColorStop(1, 'rgba(240,246,255,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = tex(c, true);
  t.repeat.set(6, 6);
  return t;
}

// Charcoal slate kiln floor
function paintFlagstones() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#3d424e';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#252832';
  g.lineWidth = 5;
  for (let y = 0; y < 256; y += 64) {
    const off = (y / 64) % 2 === 0 ? 0 : 48;
    for (let x = -48; x < 256; x += 96) g.strokeRect(x + off, y, 96, 64);
  }
  const t = tex(c, true);
  t.repeat.set(3, 4);
  return t;
}

function paintSnowyNightWin() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#0f1c3b');
  gr.addColorStop(1, '#264474');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#18243c';
  g.beginPath(); g.moveTo(96, 210); g.lineTo(128, 70); g.lineTo(160, 210); g.fill();
  g.fillStyle = '#eef6ff';
  for (let i = 0; i < 42; i++) {
    g.beginPath(); g.arc(hash(i * 5) * 256, hash(i * 9) * 256, 2.5, 0, 7); g.fill();
  }
  return tex(c);
}

function paintCathedralRose() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#20222a';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#e29434';
  g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
  g.fillStyle = '#8e2d26';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath(); g.arc(128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62, 22, 0, 7); g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke();
  return tex(c);
}

function paintSky(s: typeof LOOK_SKY.day) {
  const c = cv(512, 256), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 256);
  s.stops.forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  return tex(c, true);
}

type RMats = {
  clinicFloor: THREE.MeshToonMaterial;
  clinicWall: THREE.MeshToonMaterial;
  steel: THREE.MeshToonMaterial;
  linen: THREE.MeshToonMaterial;
  kilnBrick: THREE.MeshToonMaterial;
  flagstone: THREE.MeshToonMaterial;
  stoneBench: THREE.MeshToonMaterial;
  ember: THREE.MeshBasicMaterial;
  nightWin: THREE.MeshToonMaterial;
  snowCobble: THREE.MeshToonMaterial;
  snowBank: THREE.MeshToonMaterial;
  snowFlake: THREE.MeshBasicMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  cathedralStone: THREE.MeshToonMaterial;
  slateRoof: THREE.MeshToonMaterial;
  roseWin: THREE.MeshToonMaterial;
  clearGlass: THREE.MeshBasicMaterial;
  snowWhite: THREE.MeshBasicMaterial;
  bulbHot: THREE.MeshBasicMaterial;
  causticSpot: THREE.MeshBasicMaterial;
  pewter: THREE.MeshToonMaterial;
  goldSpire: THREE.MeshToonMaterial;
  pineGreen: THREE.MeshToonMaterial;
  velvetRed: THREE.MeshToonMaterial;
  obsidian: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  timber: THREE.MeshToonMaterial;
  kilnPatentPlaque: THREE.MeshToonMaterial;
  stallBanner: THREE.MeshToonMaterial;
  parisTag: THREE.MeshToonMaterial;
  viennaTag: THREE.MeshToonMaterial;
  monumentPlaque: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      clinicFloor: toon({map: paintClinicTiles(), gradientMap: r}),
      clinicWall: toon({map: paintClinicWall(), gradientMap: r}),
      steel: new THREE.MeshToonMaterial({color: '#66707a', gradientMap: r}),
      linen: toon({color: '#ebe6da', gradientMap: r}),
      kilnBrick: toon({map: drawBrick('#843426', '#c8b698'), gradientMap: r}),
      flagstone: toon({map: paintFlagstones(), gradientMap: r}),
      stoneBench: new THREE.MeshToonMaterial({color: '#2e333e', gradientMap: r}),
      ember: new THREE.MeshBasicMaterial({color: '#e85a1c'}),
      nightWin: toon({map: paintSnowyNightWin(), gradientMap: r}),
      snowCobble: toon({map: paintSnowCobbles(), gradientMap: r}),
      snowBank: toon({color: '#edf4fc', gradientMap: r}),
      snowFlake: new THREE.MeshBasicMaterial({color: '#ffffff'}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      cathedralStone: toon({color: '#6e6872', gradientMap: r}),
      slateRoof: toon({color: '#343c4c', gradientMap: r}),
      roseWin: new THREE.MeshToonMaterial({map: paintCathedralRose(), gradientMap: r}),
      clearGlass: new THREE.MeshBasicMaterial({color: '#dff0ff', transparent: true, opacity: 0.25, depthWrite: false}),
      snowWhite: new THREE.MeshBasicMaterial({color: '#f2f7ff'}),
      bulbHot: new THREE.MeshBasicMaterial({color: '#ffd068'}),
      causticSpot: new THREE.MeshBasicMaterial({color: '#ffcf56', transparent: true, opacity: 0.9, depthWrite: false}),
      pewter: new THREE.MeshToonMaterial({color: '#4b5460', gradientMap: r}),
      goldSpire: new THREE.MeshToonMaterial({color: '#b88a2c', gradientMap: r}),
      pineGreen: toon({color: '#224c38', gradientMap: r}),
      velvetRed: toon({color: '#8a2224', gradientMap: r}),
      obsidian: new THREE.MeshToonMaterial({color: '#20242c', gradientMap: r}),
      brass: toon({color: '#b88628', gradientMap: r}),
      timber: toon({map: drawWood('#5e3d24', {planks: 3, seed: 5}), gradientMap: r}),
      kilnPatentPlaque: toon({map: drawPlaque([['VIENNA · 1900', 1.25, '#fbf3e0'], ['SCHNEESTURMKUGEL', 0.8, '#f6e7b4']], {w: 512, h: 256, bg: '#224c38', border: '#241726'}), gradientMap: r}),
      stallBanner: toon({map: drawPlaque([['GLASKUGELN · WIEN', 1.28, '#fbf3e0'], ['ERWIN PERZY · 1900', 0.82, '#f6e7b4']], {w: 1024, h: 256, bg: '#8a2224', border: '#241726'}), gradientMap: r}),
      parisTag: toon({map: drawPlaque([['PARIS · 1878', 1.2, '#fbf3e0'], ['TINY DESK WEIGHT', 0.82, '#f6e7b4']], {w: 512, h: 256, bg: '#4e5462', border: '#241726'}), gradientMap: r}),
      viennaTag: toon({map: drawPlaque([['PERZY · 1900', 1.2, '#fbf3e0'], ['HOLIDAY ICON', 0.85, '#f6e7b4']], {w: 512, h: 256, bg: '#224c38', border: '#241726'}), gradientMap: r}),
      monumentPlaque: toon({map: drawPlaque([['300,000 / YEAR', 1.25, '#fbf3e0'], ['PERZY FAMILY · WIEN', 0.82, '#f6e7b4']], {w: 512, h: 256, bg: '#8a2224', border: '#241726'}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Animated swirling snow flakes inside crystal globe (depthWrite: false glass sits outside!)
const SwirlingFlakes: React.FC<{rm: RMats; f: number; count?: number; rad?: number; yBase?: number; cloudy?: boolean}> = ({
  rm, f, count = 22, rad = 0.08, yBase = 0.04, cloudy = false,
}) => (
  <group>
    {Array.from({length: count}, (_, i) => {
      const th = f * (cloudy ? 0.14 : 0.07) + i * 2.1;
      const rr = rad * (0.25 + ((i * 7) % 10) / 14);
      const yy = yBase + ((i * 0.03 + f * 0.004) % (rad * 1.4));
      return (
        <M
          key={i}
          m={rm.snowWhite}
          g={sph}
          p={[Math.cos(th) * rr, yy, Math.sin(th) * rr]}
          s={[cloudy ? 0.011 : 0.007, cloudy ? 0.011 : 0.007, cloudy ? 0.011 : 0.007]}
          sh={false}
          rc={false}
        />
      );
    })}
  </group>
);

// Sealed Vienna Snow Globe (church spire + snow bank + swirling flakes inside clear glass!)
const ViennaSnowGlobe: React.FC<{rm: RMats; p: V3; f: number; sc?: number}> = ({rm, p, f, sc = 1}) => (
  <group position={p} scale={sc}>
    <M m={rm.obsidian} g={cyl} p={[0, 0.045, 0]} s={[0.105, 0.09, 0.105]} />
    <M m={rm.brass} g={cyl} p={[0, 0.095, 0]} s={[0.108, 0.014, 0.108]} />
    {/* White snow base inside */}
    <M m={rm.snowWhite} g={cyl} p={[0, 0.125, 0]} s={[0.095, 0.035, 0.095]} sh={false} />
    {/* St. Stephen pewter spire */}
    <M m={rm.pewter} p={[0, 0.18, 0]} s={[0.058, 0.075, 0.048]} />
    <M m={rm.goldSpire} g={cone} p={[-0.016, 0.255, 0]} s={[0.022, 0.09, 0.022]} />
    <M m={rm.goldSpire} g={cone} p={[0.018, 0.24, 0]} s={[0.018, 0.06, 0.018]} />
    <SwirlingFlakes rm={rm} f={f} count={20} rad={0.085} yBase={0.14} />
    {/* Clear sphere rendered last via depthWrite:false */}
    <M m={rm.clearGlass} g={sph} p={[0, 0.21, 0]} s={[0.132, 0.132, 0.132]} sh={false} rc={false} />
  </group>
);

// Set 1: 1900 Vienna Surgical Operating Theatre (x=-20..-10, z=-4..6)
const SurgicalTheatre: React.FC<{rm: RMats; p: V3; f: number; phase: string}> = ({rm, p, f, phase}) => {
  const lampSwing = phase === 'problem' ? Math.sin(f * 0.16) * 0.05 : 0;
  return (
    <group position={p}>
      {/* Floor & clinical sage-plaster walls */}
      <M m={rm.clinicFloor} g={plane} p={[0, 0, 1]} s={[10.4, 10.4, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.clinicWall} p={[0, 1.85, -4.0]} s={[10.4, 3.7, 0.14]} />
      <M m={rm.clinicWall} p={[-5.1, 1.85, 1.0]} s={[0.14, 3.7, 10.2]} />
      <M m={rm.clinicWall} p={[5.1, 1.85, 1.0]} s={[0.14, 3.7, 10.2]} />
      <M m={rm.linen} p={[0, 3.75, 1.0]} s={[10.6, 0.18, 10.6]} sh={false} rc={false} />
      {/* Rear apothecary cabinet */}
      <M m={rm.steel} p={[-2.4, 1.4, -3.7]} s={[1.8, 2.2, 0.45]} />
      <M m={rm.clearGlass} p={[-2.4, 1.65, -3.45]} s={[1.5, 1.3, 0.03]} sh={false} rc={false} />
      {/* Operating gurney table centered at z=1.2 -> local z=0.2 since group p=[-15,0,0] */}
      <group position={[0, 0, 0.2]}>
        <M m={rm.steel} p={[-0.65, 0.4, -0.3]} s={[0.07, 0.8, 0.07]} />
        <M m={rm.steel} p={[0.65, 0.4, -0.3]} s={[0.07, 0.8, 0.07]} />
        <M m={rm.steel} p={[-0.65, 0.4, 0.3]} s={[0.07, 0.8, 0.07]} />
        <M m={rm.steel} p={[0.65, 0.4, 0.3]} s={[0.07, 0.8, 0.07]} />
        <M m={rm.steel} p={[0, 0.81, 0]} s={[1.65, 0.07, 0.92]} />
        <M m={rm.linen} p={[0, 0.86, 0]} s={[1.55, 0.05, 0.82]} />
        {/* Brass surgical instrument tray */}
        <M m={rm.brass} p={[0, 0.9, 0]} s={[0.42, 0.03, 0.28]} />
        <M m={rm.steel} p={[-0.08, 0.93, 0]} s={[0.18, 0.015, 0.025]} />
        <M m={rm.steel} p={[0.08, 0.93, 0.03]} s={[0.16, 0.015, 0.02]} />
      </group>
      {/* Tall cast-iron surgical Schusterkugel focus lamp stand behind table */}
      <group position={[0, 0, -0.55]} rotation={[0, 0, lampSwing]}>
        <M m={rm.obsidian} g={cyl} p={[0, 0.04, 0]} s={[0.28, 0.08, 0.28]} />
        <M m={rm.obsidian} g={cyl} p={[0, 0.72, 0]} s={[0.035, 1.36, 0.035]} />
        <M m={rm.obsidian} p={[0, 1.38, 0.14]} s={[0.05, 0.05, 0.32]} />
        {/* Hot filament bulb behind water lens + semolina shaker in hook */}
        <M m={rm.bulbHot} g={sph} p={[0, 1.25, 0.12]} s={[0.055, 0.055, 0.055]} sh={false} rc={false} />
        <group position={[0, 1.25, 0.28]}>
          <SwirlingFlakes rm={rm} f={f} count={18} rad={0.07} yBase={-0.05} cloudy />
          <M m={rm.clearGlass} g={sph} p={[0, 0, 0]} s={[0.115, 0.115, 0.115]} sh={false} rc={false} />
        </group>
      </group>
    </group>
  );
};

// Set 2: 1900 Vienna Brick Glassblower's Kiln Vault (x=10..16, z=-5..3)
const GlassKilnVault: React.FC<{rm: RMats; f: number; phase: string}> = ({rm, f, phase}) => (
  <group>
    <M m={rm.flagstone} g={plane} p={[13, 0, -1]} s={[6.4, 8.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={rm.kilnBrick} p={[13, 1.8, -5.0]} s={[6.4, 3.6, 0.18]} />
    <M m={rm.kilnBrick} p={[10.0, 1.8, -0.8]} s={[0.18, 3.6, 8.6]} />
    <M m={rm.kilnBrick} p={[16.0, 1.8, -0.8]} s={[0.18, 3.6, 8.6]} />
    <M m={rm.stoneBench} p={[13, 3.55, -0.8]} s={[6.4, 0.22, 8.6]} sh={false} rc={false} />
    {/* Arched Snowy Vienna Window */}
    <M m={rm.nightWin} g={plane} p={[11.4, 2.05, -4.88]} s={[1.15, 1.25, 1]} sh={false} rc={false} />
    <M m={rm.obsidian} p={[11.4, 2.05, -4.86]} s={[1.25, 0.06, 0.05]} sh={false} />
    <M m={rm.obsidian} p={[11.4, 2.05, -4.86]} s={[0.06, 1.32, 0.05]} sh={false} />
    {/* Glowing Red-Brick Glass Kiln Furnace on right-rear corner */}
    <group position={[14.4, 0, -4.1]}>
      <M m={rm.kilnBrick} p={[0, 1.15, 0]} s={[1.9, 2.3, 1.1]} />
      <M m={rm.ember} p={[0, 0.72, 0.56]} s={[0.85, 0.52, 0.04]} sh={false} />
      <M m={rm.obsidian} p={[-0.46, 0.72, 0.58]} s={[0.08, 0.6, 0.06]} />
      <M m={rm.obsidian} p={[0.46, 0.72, 0.58]} s={[0.08, 0.6, 0.06]} />
    </group>
    {/* Dark Slate Stone Glassmaker Bench at [12.0, 0, -1.0] */}
    <group position={[12.0, 0, -1.0]}>
      <M m={rm.stoneBench} p={[0, 0.86, 0]} s={[2.1, 0.09, 0.8]} />
      <M m={rm.obsidian} p={[-0.85, 0.42, -0.25]} s={[0.14, 0.84, 0.14]} />
      <M m={rm.obsidian} p={[0.85, 0.42, -0.25]} s={[0.14, 0.84, 0.14]} />
      <M m={rm.obsidian} p={[-0.85, 0.42, 0.25]} s={[0.14, 0.84, 0.14]} />
      <M m={rm.obsidian} p={[0.85, 0.42, 0.25]} s={[0.14, 0.84, 0.14]} />
    </group>
    {/* Story Beat Hero on Kiln Bench ([12.0, 0.91, -1.0]) */}
    <group position={[12.0, 0.91, -1.0]}>
      {phase === 'experiment' && (
        <group>
          <M m={rm.brass} g={cyl} p={[-0.22, 0.04, 0]} s={[0.06, 0.08, 0.06]} />
          <M m={rm.bulbHot} g={sph} p={[-0.22, 0.18, 0]} s={[0.05, 0.05, 0.05]} sh={false} rc={false} />
          <M m={rm.obsidian} g={cyl} p={[0.02, 0.07, 0]} s={[0.08, 0.14, 0.08]} />
          <M m={rm.clearGlass} g={sph} p={[0.02, 0.21, 0]} s={[0.125, 0.125, 0.125]} sh={false} rc={false} />
          {/* Caustic focused light dot */}
          <M m={rm.causticSpot} g={circ} p={[0.32, 0.008, 0]} s={[0.14, 0.14, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} rc={false} />
        </group>
      )}
      {phase === 'worse' && (
        <group>
          <M m={rm.bulbHot} g={sph} p={[-0.2, 0.18, 0]} s={[0.045, 0.045, 0.045]} sh={false} rc={false} />
          <M m={rm.obsidian} g={cyl} p={[0.02, 0.07, 0]} s={[0.08, 0.14, 0.08]} />
          <SwirlingFlakes rm={rm} f={f} count={28} rad={0.095} yBase={0.14} cloudy />
          <M m={rm.clearGlass} g={sph} p={[0.02, 0.21, 0]} s={[0.135, 0.135, 0.135]} sh={false} rc={false} />
        </group>
      )}
      {phase === 'turn' && (
        <group>
          {/* Pewter tiny church model beside settling swirl orb */}
          <group position={[-0.22, 0.0, 0.04]}>
            <M m={rm.pewter} p={[0, 0.07, 0]} s={[0.12, 0.14, 0.09]} />
            <M m={rm.goldSpire} g={cone} p={[-0.025, 0.20, 0]} s={[0.04, 0.16, 0.04]} />
            <M m={rm.goldSpire} g={cone} p={[0.028, 0.175, 0]} s={[0.032, 0.11, 0.032]} />
          </group>
          <M m={rm.obsidian} g={cyl} p={[0.1, 0.06, 0]} s={[0.08, 0.12, 0.08]} />
          <SwirlingFlakes rm={rm} f={f} count={18} rad={0.085} yBase={0.14} />
          <M m={rm.clearGlass} g={sph} p={[0.1, 0.20, 0]} s={[0.125, 0.125, 0.125]} sh={false} rc={false} />
        </group>
      )}
      {phase === 'build' && (
        <group>
          <ViennaSnowGlobe rm={rm} p={[-0.12, 0, 0]} f={f} sc={1.15} />
          <group position={[0.24, 0, -0.06]} rotation={[0, -0.24, 0]}>
            <M m={rm.obsidian} p={[0, 0.1, 0]} s={[0.21, 0.19, 0.03]} />
            <M m={rm.kilnPatentPlaque} g={plane} p={[0, 0.1, 0.02]} s={[0.19, 0.11, 1]} sh={false} />
          </group>
        </group>
      )}
    </group>
  </group>
);

// Set 3: Snowy St. Stephen's Gothic Cathedral Plaza & Christmas Market (x=-6..6, z=12..25)
const SnowyCathedralPlaza: React.FC<{rm: RMats; f: number; phase: string; isGolden: boolean}> = ({
  rm, f, phase, isGolden,
}) => (
  <group>
    {/* Sky Dome */}
    <mesh geometry={new THREE.CylinderGeometry(160, 160, 130, 36, 1, true)} material={isGolden ? rm.skyGold : rm.skyDay} position={[0, 50, 18]} />
    <mesh geometry={new THREE.CircleGeometry(160, 28)} material={rm.skyDay} rotation={[Math.PI / 2, 0, 0]} position={[0, 115, 18]} />
    {/* Snowy cobblestone plaza ground */}
    <M m={rm.snowCobble} g={plane} p={[0, 0, 18]} s={[70, 50, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    {/* Cathedral Facade & Gothic Buttresses at z=12.4 */}
    <group position={[0, 0, 12.4]}>
      <M m={rm.cathedralStone} p={[0, 3.6, 0]} s={[12.5, 7.2, 1.5]} />
      {/* Gothic stone buttress piers */}
      {[-4.6, -2.0, 2.0, 4.6].map((bx, i) => (
        <M key={i} m={rm.slateRoof} p={[bx, 3.6, 0.85]} s={[0.45, 7.2, 0.35]} />
      ))}
      {/* Pointed lancet stained-glass side windows */}
      {[-3.3, 3.3].map((wx, i) => (
        <group key={i} position={[wx, 2.35, 0.79]}>
          <M m={rm.obsidian} p={[0, 0, 0]} s={[1.15, 2.1, 0.08]} />
          <M m={rm.roseWin} g={plane} p={[0, 0, 0.05]} s={[0.92, 1.8, 1]} sh={false} rc={false} />
        </group>
      ))}
      <M m={rm.slateRoof} g={cone} p={[-4.2, 8.6, 0]} s={[2.1, 3.6, 2.1]} />
      <M m={rm.slateRoof} g={cone} p={[4.2, 8.6, 0]} s={[2.1, 3.6, 2.1]} />
      <M m={rm.goldSpire} g={cone} p={[0, 8.4, 0]} s={[0.9, 2.8, 0.9]} />
      <M m={rm.timber} p={[0, 1.35, 0.78]} s={[2.2, 2.7, 0.12]} />
      <M m={rm.brass} p={[0, 2.75, 0.86]} s={[2.4, 0.16, 0.14]} />
      <M m={rm.roseWin} g={circ} p={[0, 4.45, 0.79]} s={[1.15, 1.15, 1]} sh={false} rc={false} />
      <M m={rm.snowBank} p={[0, 0.12, 1.0]} s={[13.2, 0.24, 0.7]} />
    </group>
    {/* Christmas Market Timber Booth at [3.4, 0, 18.2] */}
    <group position={[3.4, 0, 18.2]}>
      <M m={rm.timber} p={[0, 0.45, 0]} s={[1.7, 0.9, 1.4]} />
      <M m={rm.velvetRed} p={[0, 0.91, 0]} s={[1.76, 0.05, 1.46]} />
      <M m={rm.timber} p={[-0.78, 1.5, -0.62]} s={[0.1, 1.2, 0.1]} />
      <M m={rm.timber} p={[0.78, 1.5, -0.62]} s={[0.1, 1.2, 0.1]} />
      <M m={rm.timber} p={[-0.78, 1.5, 0.62]} s={[0.1, 1.2, 0.1]} />
      <M m={rm.timber} p={[0.78, 1.5, 0.62]} s={[0.1, 1.2, 0.1]} />
      <M m={rm.pineGreen} p={[0, 2.18, 0]} s={[1.95, 0.28, 1.65]} />
      <M m={rm.snowBank} p={[0, 2.35, 0]} s={[2.0, 0.1, 1.7]} />
      <M m={rm.stallBanner} g={plane} p={[0, 2.1, 0.84]} s={[1.65, 0.36, 1]} sh={false} />
      {[-0.45, 0.0, 0.45].map((gx, i) => (
        <ViennaSnowGlobe key={i} rm={rm} p={[gx, 0.94, 0.25]} f={f + i * 19} sc={0.85} />
      ))}
    </group>
    {/* Comparison Market Display Table at [-3.0, 0, 19.6] */}
    <group position={[-3.0, 0, 19.6]}>
      <M m={rm.timber} p={[0, 0.36, 0]} s={[1.15, 0.72, 0.85]} />
      <M m={rm.parisTag} g={plane} p={[-0.24, 0.42, 0.43]} s={[0.40, 0.22, 1]} sh={false} />
      <M m={rm.viennaTag} g={plane} p={[0.24, 0.42, 0.43]} s={[0.40, 0.22, 1]} sh={false} />
      {/* Tiny 1878 Paris storm dome vs Hero Vienna Cathedral Snow Globe */}
      <group position={[-0.24, 0.73, 0]}>
        <M m={rm.pewter} g={cyl} p={[0, 0.03, 0]} s={[0.075, 0.06, 0.075]} />
        <M m={rm.clearGlass} g={sph} p={[0, 0.09, 0]} s={[0.085, 0.085, 0.085]} sh={false} rc={false} />
      </group>
      <ViennaSnowGlobe rm={rm} p={[0.24, 0.73, 0]} f={f} sc={1.12} />
    </group>
    {/* End Monumental Snow Globe Column (visible in end beat at [0, 0, 19.5]) */}
    {phase === 'end' && (
      <group position={[0, 0, 19.5]}>
        <M m={rm.cathedralStone} p={[0, 0.45, 0]} s={[0.85, 0.90, 0.85]} />
        <M m={rm.monumentPlaque} g={plane} p={[0, 0.68, 0.435]} s={[0.66, 0.28, 1]} sh={false} />
        <ViennaSnowGlobe rm={rm} p={[0, 0.91, 0]} f={f} sc={1.65} />
      </group>
    )}
    {/* Falling 3D Vienna Snow Particles across the courtyard */}
    {Array.from({length: 55}, (_, i) => {
      const sx = -5.5 + hash(i * 3.7) * 11.0;
      const sz = 14.5 + hash(i * 7.3) * 8.5;
      const sy = 4.2 - ((f * 0.045 + hash(i * 11.1) * 4.2) % 4.2);
      return (
        <M
          key={i}
          m={rm.snowFlake}
          g={sph}
          p={[sx + Math.sin(f * 0.08 + i) * 0.14, sy, sz]}
          s={[0.025, 0.025, 0.025]}
          sh={false}
          rc={false}
        />
      );
    })}
  </group>
);

type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const sh = shotAt(f);
  const {rm} = d;
  const inSurgery = ['hook', 'problem'].includes(sh.name);
  const inKiln = ['experiment', 'worse', 'turn', 'build'].includes(sh.name);
  const inPlaza = ['mock', 'deal', 'spread', 'end'].includes(sh.name);
  return (
    <>
      {inSurgery && <SurgicalTheatre rm={rm} p={[-15.0, 0, 0]} f={f} phase={sh.name} />}
      {inKiln && <GlassKilnVault rm={rm} f={f} phase={sh.name} />}
      {inPlaza && <SnowyCathedralPlaza rm={rm} f={f} phase={sh.name} isGolden={tod === 'golden'} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;