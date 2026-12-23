// Set, props & textures for 13_hanway v2 (Fleet Street Wet Cobbles -> St. James Limestone Arcade -> Paris Silk Salon).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, cl, ease, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '13_hanway/voice.wav',
  bed: '13_hanway/bed.wav',
};

const INK = '#241726';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const sph = new THREE.SphereGeometry(1, 16, 12);
const torus = new THREE.TorusGeometry(1, 0.16, 10, 24, Math.PI * 1.15);
const canopy = new THREE.ConeGeometry(1, 0.42, 8);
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

// Rain-slick dark charcoal Fleet Street cobblestones with shallow puddle reflections
function paintWetCobbles() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#252c36';
  g.fillRect(0, 0, 256, 256);
  const tones = ['#313a47', '#3b4656', '#2b333f', '#445163'];
  let idx = 0;
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * 16;
    for (let col = -1; col < 8; col++) {
      g.fillStyle = tones[(idx++ * 3 + row) % tones.length];
      g.fillRect(col * 32 + off + 2, row * 32 + 2, 28, 28);
    }
  }
  // Wet sheen puddles
  g.fillStyle = 'rgba(130, 165, 200, 0.16)';
  g.beginPath(); g.ellipse(90, 86, 48, 22, 0.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(196, 188, 38, 18, -0.3, 0, Math.PI * 2); g.fill();
  const t = tex(c, true);
  t.repeat.set(7, 7);
  return t;
}

// Damp ashlar ragstone Georgian London facade
function paintGeorgianAshlar() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#625d54';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#3f3b34';
  g.lineWidth = 4;
  for (let row = 0; row < 6; row++) {
    const y = row * 42;
    const off = (row % 2) * 32;
    g.strokeRect(0, y, 256, 42);
    for (let col = -1; col < 4; col++) {
      g.strokeRect(col * 64 + off, y, 64, 42);
    }
  }
  const t = tex(c, true);
  t.repeat.set(4, 2);
  return t;
}

// Bath stone diagonal diamond flagstones for St. James Colonnade
function paintBathStone() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#cfc6b0';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#535a65';
  g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 128); g.lineTo(128, 256); g.lineTo(0, 128); g.closePath(); g.fill();
  g.strokeStyle = '#8b8373';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 252, 252);
  const t = tex(c, true);
  t.repeat.set(6, 7);
  return t;
}

// Georgian warm Portland limestone arcade backdrop with recessed tall arch silhouettes
function paintLimestoneArcade() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#d4cab3';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#404854';
  g.beginPath(); g.roundRect(42, 46, 172, 210, [86, 86, 0, 0]); g.fill();
  g.strokeStyle = '#a3977e';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 244, 244);
  const t = tex(c, true);
  t.repeat.set(4, 1);
  return t;
}

// 1705 Paris Versailles herringbone warm oak floor
function paintVersaillesParquet() {
  const t = drawWood('#8a6038', {planks: 8, seed: 19});
  t.repeat.set(4, 4);
  return t;
}

// Paris Cream-Gold Silk Damask interior wall with dark walnut dado rail
function paintSilkDamask() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#bfb08c';
  g.fillRect(0, 0, 256, 170);
  g.fillStyle = '#a5956f';
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 170);
  g.fillStyle = '#462c1c';
  g.fillRect(0, 170, 256, 86);
  g.fillStyle = '#b88f38';
  g.fillRect(0, 165, 256, 8);
  const t = tex(c, true);
  t.repeat.set(5, 1);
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
  wetCobbles: THREE.MeshToonMaterial;
  ashlarWall: THREE.MeshToonMaterial;
  wetStone: THREE.MeshToonMaterial;
  bathStone: THREE.MeshToonMaterial;
  limestone: THREE.MeshToonMaterial;
  velvetCap: THREE.MeshToonMaterial;
  parquetFloor: THREE.MeshToonMaterial;
  silkWall: THREE.MeshToonMaterial;
  mahogany: THREE.MeshToonMaterial;
  skyStorm: THREE.MeshBasicMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  oilBlack: THREE.MeshToonMaterial;
  oilGreen: THREE.MeshToonMaterial;
  oilClaret: THREE.MeshToonMaterial;
  oilTeal: THREE.MeshToonMaterial;
  oilOchre: THREE.MeshToonMaterial;
  parisRose: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  walnutCane: THREE.MeshToonMaterial;
  iron: THREE.MeshToonMaterial;
  lanternGlow: THREE.MeshBasicMaterial;
  rainStreak: THREE.MeshBasicMaterial;
  puddle: THREE.MeshToonMaterial;
  parchment: THREE.MeshToonMaterial;
  deskBlotter: THREE.MeshToonMaterial;
  edictSign: THREE.MeshToonMaterial;
  calendarSign: THREE.MeshToonMaterial;
  waxRed: THREE.MeshToonMaterial;
  oliveRind: THREE.MeshToonMaterial;
  cabbage: THREE.MeshToonMaterial;
  hookSign: THREE.MeshToonMaterial;
  fleetBanner: THREE.MeshToonMaterial;
  problemSign: THREE.MeshToonMaterial;
  ideaSign: THREE.MeshToonMaterial;
  buildSign: THREE.MeshToonMaterial;
  arcadeBanner: THREE.MeshToonMaterial;
  mockSign: THREE.MeshToonMaterial;
  worseSign: THREE.MeshToonMaterial;
  salonBanner: THREE.MeshToonMaterial;
  turnSign: THREE.MeshToonMaterial;
  dealSign: THREE.MeshToonMaterial;
  spreadSign: THREE.MeshToonMaterial;
  endSign: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      wetCobbles: toon({map: paintWetCobbles(), gradientMap: r}),
      ashlarWall: toon({map: paintGeorgianAshlar(), gradientMap: r}),
      wetStone: toon({color: '#343c47', gradientMap: r}),
      bathStone: toon({map: paintBathStone(), gradientMap: r}),
      limestone: toon({map: paintLimestoneArcade(), gradientMap: r}),
      velvetCap: toon({color: '#1b4735', gradientMap: r}),
      parquetFloor: new THREE.MeshToonMaterial({map: paintVersaillesParquet(), gradientMap: r}),
      silkWall: new THREE.MeshToonMaterial({map: paintSilkDamask(), gradientMap: r}),
      mahogany: new THREE.MeshToonMaterial({color: '#5a341e', gradientMap: r}),
      skyStorm: new THREE.MeshBasicMaterial({map: paintSky({stops: [[0, '#1a2534'], [0.55, '#37485e'], [1, '#586d86']]} as typeof LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      oilBlack: new THREE.MeshToonMaterial({color: '#171d26', gradientMap: r}),
      oilGreen: new THREE.MeshToonMaterial({color: '#1e5034', gradientMap: r}),
      oilClaret: new THREE.MeshToonMaterial({color: '#731e29', gradientMap: r}),
      oilTeal: new THREE.MeshToonMaterial({color: '#1f636b', gradientMap: r}),
      oilOchre: new THREE.MeshToonMaterial({color: '#b58024', gradientMap: r}),
      parisRose: new THREE.MeshToonMaterial({color: '#9e2e4c', gradientMap: r}),
      brass: new THREE.MeshToonMaterial({color: '#a87d28', gradientMap: r}),
      walnutCane: new THREE.MeshToonMaterial({color: '#4e2e19', gradientMap: r}),
      iron: toon({color: '#20262e', gradientMap: r}),
      lanternGlow: new THREE.MeshBasicMaterial({color: '#ffd573'}),
      rainStreak: new THREE.MeshBasicMaterial({color: '#cce8ff', transparent: true, opacity: 0.65}),
      puddle: toon({color: '#3c5d7a', gradientMap: r}),
      parchment: new THREE.MeshToonMaterial({color: '#bfae8c', gradientMap: r}),
      deskBlotter: new THREE.MeshToonMaterial({color: '#241a15', gradientMap: r}),
      edictSign: new THREE.MeshToonMaterial({map: drawPlaque([['ARMY ORDER · WELLINGTON', 1.12, '#fbf3e0'], ['NO UMBRELLAS ON DUTY', 0.80, '#ffb8b8']], {w: 512, h: 256, bg: '#3e1218', border: INK}), gradientMap: r}),
      calendarSign: new THREE.MeshToonMaterial({map: drawPlaque([['1750 -> 1780', 1.38, '#fbf3e0'], ['DRY FOR 30 YEARS', 0.88, '#b8f5d0']], {w: 512, h: 256, bg: '#162c22', border: INK}), gradientMap: r}),
      waxRed: new THREE.MeshToonMaterial({color: '#8e1820', gradientMap: r}),
      oliveRind: toon({color: '#b89a38', gradientMap: r}),
      cabbage: toon({color: '#5a8034', gradientMap: r}),
      hookSign: toon({map: drawPlaque([['LONDON STREETS · 1750', 1.22, '#fbf3e0'], ['PELTED FOR ONE UMBRELLA', 0.78, '#ffd9a8']], {w: 512, h: 256, bg: '#1e2c3e', border: INK}), gradientMap: r}),
      fleetBanner: toon({map: drawPlaque([['FLEET STREET · LONDON 1750', 1.16, '#fbf3e0'], ['RAINY COBBLES & HACKNEY CABS', 0.78, '#cde6ff']], {w: 768, h: 256, bg: '#202934', border: INK}), gradientMap: r}),
      problemSign: toon({map: drawPlaque([['18TH-CENTURY LONDON', 1.22, '#fbf3e0'], ['COSTLY CABS OR SOAKED COATS', 0.78, '#ffe2b8']], {w: 512, h: 256, bg: '#1b3d34', border: INK}), gradientMap: r}),
      ideaSign: new THREE.MeshToonMaterial({map: drawPlaque([['PARIS · 1705 · JEAN MARIUS', 1.16, '#fbf3e0'], ['FOLDING SILK ONLY FOR LADIES', 0.76, '#ffd4e0']], {w: 512, h: 256, bg: '#3e1828', border: INK}), gradientMap: r}),
      buildSign: toon({map: drawPlaque([['JONAS HANWAY · 1750', 1.22, '#fbf3e0'], ['FIRST OILED-SILK CANOPY', 0.80, '#c8f5dc']], {w: 512, h: 256, bg: '#18364a', border: INK}), gradientMap: r}),
      arcadeBanner: toon({map: drawPlaque([['ST. JAMES SQUARE ARCADE', 1.18, '#fbf3e0'], ['GEORGIAN LONDON FASHION', 0.78, '#ffe4b4']], {w: 768, h: 256, bg: '#1c3e32', border: INK}), gradientMap: r}),
      mockSign: toon({map: drawPlaque([['COACHMEN HOOTED DAILY', 1.20, '#fbf3e0'], ['CALLING HIM MINCING FRENCHMAN', 0.76, '#ffd2c8']], {w: 512, h: 256, bg: '#5a1e24', border: INK}), gradientMap: r}),
      worseSign: new THREE.MeshToonMaterial({map: drawPlaque([['GARBAGE & WELLINGTON BAN', 1.16, '#fbf3e0'], ['SOLDIERS FORBIDDEN UMBRELLAS', 0.76, '#ffe0b4']], {w: 512, h: 256, bg: '#36141a', border: INK}), gradientMap: r}),
      salonBanner: new THREE.MeshToonMaterial({map: drawPlaque([['1705 PARIS TO WELLINGTON', 1.16, '#fbf3e0'], ['SILK PARASOLS & ARMY EDICT', 0.78, '#ffe4b4']], {w: 768, h: 256, bg: '#2e1e16', border: INK}), gradientMap: r}),
      turnSign: new THREE.MeshToonMaterial({map: drawPlaque([['30 YEARS UNYIELDING WALK', 1.18, '#fbf3e0'], ['STAYED DRY WHILE CABS LOST', 0.76, '#c8ffdc']], {w: 512, h: 256, bg: '#152c22', border: INK}), gradientMap: r}),
      dealSign: toon({map: drawPlaque([['LONDON TAILORS · FOLDING', 1.18, '#fbf3e0'], ['BESPOKE GENTLEMAN ORDERS', 0.78, '#ffe6b4']], {w: 512, h: 256, bg: '#36221c', border: INK}), gradientMap: r}),
      spreadSign: toon({map: drawPlaque([['SCORN BECAME A STAPLE', 1.20, '#fbf3e0'], ['ESSENTIAL ACROSS BRITAIN', 0.78, '#c8f8dc']], {w: 512, h: 256, bg: '#1b4736', border: INK}), gradientMap: r}),
      endSign: toon({map: drawPlaque([['1750 SCORN -> BRITISH ICON', 1.18, '#fbf3e0'], ['THANKS TO JONAS HANWAY', 0.78, '#ffe8b8']], {w: 512, h: 256, bg: '#5e1c24', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; g?: THREE.BufferGeometry; p?: V3; s?: V3; r?: V3; sh?: boolean};
const M: React.FC<MP> = ({m, g = box, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], sh = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={sh} />
);

// Bespoke sculpted 8-rib Gentleman Umbrella with wooden cane, J-crook handle & brass collar
const Umbrella: React.FC<{
  rm: RMats;
  silk: THREE.Material;
  p: V3;
  r?: V3;
  sc?: number;
  openAmt?: number;
}> = ({rm, silk, p, r = [0, 0, 0], sc = 1, openAmt = 1}) => {
  const rad = 0.22 + 0.78 * openAmt;
  const hScale = 1.45 - 0.45 * openAmt;
  return (
    <group position={p} rotation={r} scale={[sc, sc, sc]}>
      {/* Brass display ferrule base pad */}
      <M m={rm.brass} g={cyl} p={[0, 0.015, 0]} s={[0.075, 0.03, 0.075]} />
      {/* Vertical wooden shaft */}
      <M m={rm.walnutCane} g={cyl} p={[0, 0.39, 0]} s={[0.022, 0.72, 0.022]} />
      {/* Brass top finial */}
      <M m={rm.brass} g={cyl} p={[0, 0.79, 0]} s={[0.018, 0.10, 0.018]} />
      {/* Classic wooden J-hook handle raised cleanly above base */}
      <M m={rm.walnutCane} g={torus} p={[-0.045, 0.08, 0]} s={[0.048, 0.048, 0.048]} r={[0, 0, Math.PI]} />
      {/* 8-rib conical oiled-silk canopy */}
      <M m={silk} g={canopy} p={[0, 0.59, 0]} s={[0.42 * rad, 0.54 * hScale, 0.42 * rad]} />
      {/* Brass center collar */}
      <M m={rm.brass} g={cyl} p={[0, 0.45, 0]} s={[0.032, 0.04, 0.032]} />
    </group>
  );
};

// ZONE C: Fleet Street Rainy Cobbled Square (hook, mock, end)
const FleetStreetSquare: React.FC<{rm: RMats; f: number; lf: number; phase: string; isGold: boolean}> = ({rm, f, lf, phase, isGold}) => {
  const fly = ease(cl(lf / 26));
  const spin = f * 0.04;
  const popOpen = ease(cl(lf / 22));
  const showRain = phase === 'hook' || phase === 'mock';
  return (
    <group>
      <M m={isGold ? rm.skyGold : rm.skyStorm} g={sph} p={[0, 0, 18]} s={[70, 70, 70]} sh={false} />
      {/* Rain-slick cobblestones floor */}
      <M m={rm.wetCobbles} p={[0, -0.5, 19.5]} s={[26, 1, 24]} />
      {/* Georgian Ashlar stone Fleet Street building facade */}
      <M m={rm.ashlarWall} p={[0, 3.2, 12.6]} s={[16, 6.4, 1.4]} />
      {/* Twin wrought-iron gas lamp-posts */}
      {[-3.4, 3.4].map((x) => (
        <group key={x} position={[x, 0, 13.7]}>
          <M m={rm.iron} g={cyl} p={[0, 1.5, 0]} s={[0.08, 3.0, 0.08]} />
          <M m={rm.iron} p={[0, 3.02, 0]} s={[0.38, 0.06, 0.38]} />
          <M m={rm.lanternGlow} p={[0, 3.20, 0]} s={[0.26, 0.32, 0.26]} sh={false} />
          <M m={rm.iron} p={[0, 3.40, 0]} s={[0.34, 0.08, 0.34]} />
        </group>
      ))}
      <M m={rm.fleetBanner} g={plane} p={[0, 2.95, 13.45]} s={[3.1, 0.90, 1]} sh={false} />

      {/* Animated falling diagonal rain streaks */}
      {showRain && (
        <group>
          {Array.from({length: 30}, (_, i) => {
            const x = -4.2 + ((i * 1.37) % 8.4);
            const z = 14.6 + ((i * 0.71) % 5.2);
            const fallY = 5.4 - ((f * 0.28 + i * 0.63) % 5.2);
            return (
              <M key={i} m={rm.rainStreak} p={[x, fallY, z]} s={[0.024, 0.54, 0.024]} r={[0, 0, 0.14]} sh={false} />
            );
          })}
        </group>
      )}

      {/* Center wet stone pedestal */}
      <group position={[0, 0, 17.95]}>
        <M m={rm.wetStone} p={[0, 0.42, 0]} s={[2.10, 0.84, 0.96]} />
        <M m={rm.ashlarWall} p={[0, 0.85, 0]} s={[2.18, 0.05, 1.02]} />

        {phase === 'hook' && (
          <group>
            <M m={rm.hookSign} g={plane} p={[0, 0.46, 0.49]} s={[1.08, 0.42, 1]} sh={false} />
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0, 0.88, 0]} r={[0.06, spin * 0.3, -0.08]} sc={1.18} />
            {/* Flying tossed cab-driver garbage arcing and rebounding off canopy! */}
            <M m={rm.cabbage} g={sph} p={[-0.65 + fly * 0.55, 1.32 + Math.sin(fly * Math.PI) * 0.34, 0.12]} s={[0.09, 0.09, 0.09]} />
            <M m={rm.oliveRind} g={sph} p={[0.70 - fly * 0.50, 1.40 + Math.sin(fly * Math.PI) * 0.28, -0.06]} s={[0.08, 0.06, 0.08]} />
            <M m={rm.walnutCane} g={sph} p={[0.32 - fly * 0.22, 1.04 + Math.abs(Math.cos(fly * Math.PI)) * 0.24, 0.22]} s={[0.07, 0.07, 0.07]} />
          </group>
        )}

        {phase === 'mock' && (
          <group>
            <M m={rm.mockSign} g={plane} p={[0, 0.46, 0.49]} s={[1.08, 0.42, 1]} sh={false} />
            {/* Weathered timber Fleet Street post & upright black canopy weathering trash */}
            <M m={rm.walnutCane} g={cyl} p={[-0.55, 1.05, -0.08]} s={[0.10, 0.38, 0.10]} />
            <M m={rm.brass} g={cyl} p={[-0.55, 1.25, -0.08]} s={[0.11, 0.04, 0.11]} />
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0.18, 0.88, 0]} r={[0, spin * 0.4, 0.08]} sc={1.12} />
            <M m={rm.cabbage} g={sph} p={[0.62 - fly * 0.42, 1.24 + Math.sin(fly * Math.PI) * 0.28, 0.12]} s={[0.09, 0.09, 0.09]} />
            <M m={rm.waxRed} g={sph} p={[-0.45 + fly * 0.36, 1.38 + Math.sin(fly * Math.PI) * 0.26, 0.18]} s={[0.08, 0.07, 0.08]} />
          </group>
        )}

        {phase === 'end' && (
          <group>
            <M m={rm.endSign} g={plane} p={[0, 0.46, 0.49]} s={[1.08, 0.42, 1]} sh={false} />
            {/* Triumphant Fleet Street British trio popping wide open cleanly inside CU frame */}
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0, 0.88, 0]} r={[0, spin * 0.25, 0]} sc={0.98} openAmt={0.25 + 0.75 * popOpen} />
            <Umbrella rm={rm} silk={rm.oilGreen} p={[-0.46, 0.88, 0.08]} r={[0, 0.4, 0.12]} sc={0.76} openAmt={0.35 + 0.65 * popOpen} />
            <Umbrella rm={rm} silk={rm.oilClaret} p={[0.46, 0.88, 0.08]} r={[0, -0.4, -0.12]} sc={0.76} openAmt={0.35 + 0.65 * popOpen} />
          </group>
        )}
      </group>
    </group>
  );
};

// ZONE A: St. James Georgian Portland Limestone Arcade (problem, build1, deal, spread)
const StJamesArcade: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const drop = (f * 0.14) % 1;
  const openUmb = ease(cl(lf / 20));
  return (
    <group>
      <M m={rm.skyDay} g={sph} p={[-15, 0, -1]} s={[70, 70, 70]} sh={false} />
      {/* Diagonal charcoal-and-cream Bath stone floor */}
      <M m={rm.bathStone} p={[-15, -0.5, 2]} s={[12.8, 1, 18.2]} />
      <M m={rm.limestone} p={[-15, 2.0, -5.35]} s={[12.4, 4.0, 0.25]} />
      <M m={rm.limestone} p={[-21.15, 2.0, 3.4]} s={[0.25, 4.0, 17.6]} />
      <M m={rm.limestone} p={[-8.95, 2.0, 3.4]} s={[0.25, 4.0, 17.6]} />
      <M m={rm.wetStone} p={[-15, 4.05, 3.4]} s={[12.4, 0.35, 17.6]} />
      {/* 4 Georgian Fluted Portland Columns framing the arcade */}
      {[-19.2, -16.8, -13.2, -10.8].map((x) => (
        <group key={x} position={[x, 0, -4.35]}>
          <M m={rm.limestone} p={[0, 0.14, 0]} s={[0.56, 0.28, 0.56]} />
          <M m={rm.limestone} g={cyl} p={[0, 1.95, 0]} s={[0.22, 3.4, 0.22]} />
          <M m={rm.limestone} p={[0, 3.74, 0]} s={[0.58, 0.26, 0.58]} />
        </group>
      ))}
      <M m={rm.arcadeBanner} g={plane} p={[-15.0, 2.75, -5.16]} s={[2.9, 0.85, 1]} sh={false} />

      {/* Center Display Velvet Counter at [-15.0, 0, -1.35] */}
      <group position={[-15.0, 0, -1.35]}>
        <M m={rm.walnutCane} p={[0, 0.41, 0]} s={[2.06, 0.82, 0.88]} />
        <M m={rm.velvetCap} p={[0, 0.84, 0]} s={[2.12, 0.05, 0.92]} />

        {phase === 'problem' && (
          <group>
            <M m={rm.problemSign} g={plane} p={[0, 0.45, 0.45]} s={[1.05, 0.42, 1]} sh={false} />
            {/* Left: Miniature costly 2-wheel Hackney Carriage Coach + brass coins */}
            <group position={[-0.50, 0.87, 0]}>
              <M m={rm.oilClaret} p={[0, 0.16, 0]} s={[0.42, 0.24, 0.28]} />
              <M m={rm.iron} p={[0, 0.28, 0]} s={[0.44, 0.04, 0.30]} />
              <M m={rm.brass} g={cyl} p={[-0.14, 0.08, 0.16]} s={[0.11, 0.03, 0.11]} r={[Math.PI / 2, 0, 0]} />
              <M m={rm.brass} g={cyl} p={[0.14, 0.08, 0.16]} s={[0.11, 0.03, 0.11]} r={[Math.PI / 2, 0, 0]} />
              <M m={rm.brass} g={cyl} p={[0.28, 0.04, 0.12]} s={[0.05, 0.08, 0.05]} />
            </group>
            {/* Right: Puddle & soaked draped Navy wool coat sleeve dripping water */}
            <group position={[0.48, 0.87, 0]}>
              <M m={rm.puddle} g={cyl} p={[0, 0.01, 0]} s={[0.36, 0.02, 0.32]} />
              <M m={rm.oilBlack} p={[0, 0.14, 0]} s={[0.34, 0.22, 0.24]} />
              <M m={rm.rainStreak} g={sph} p={[-0.12, 0.34 - drop * 0.28, 0.10]} s={[0.025, 0.04, 0.025]} sh={false} />
              <M m={rm.rainStreak} g={sph} p={[0.10, 0.30 - ((drop + 0.5) % 1) * 0.25, 0.08]} s={[0.025, 0.04, 0.025]} sh={false} />
            </group>
          </group>
        )}

        {phase === 'build1' && (
          <group>
            <M m={rm.buildSign} g={plane} p={[0, 0.45, 0.45]} s={[1.05, 0.42, 1]} sh={false} />
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0, 0.87, 0]} r={[0, 0.25, 0]} sc={1.16} openAmt={0.2 + 0.8 * openUmb} />
            <M m={rm.brass} g={cyl} p={[0.56, 0.90, 0]} s={[0.10, 0.05, 0.10]} />
          </group>
        )}

        {phase === 'deal' && (
          <group>
            <M m={rm.dealSign} g={plane} p={[0, 0.45, 0.45]} s={[1.05, 0.42, 1]} sh={false} />
            <Umbrella rm={rm} silk={rm.oilGreen} p={[-0.56, 0.87, 0.06]} r={[0, 0.3, 0.10]} sc={0.92} />
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0, 0.87, -0.02]} r={[0, 0, 0]} sc={1.06} />
            <Umbrella rm={rm} silk={rm.oilClaret} p={[0.56, 0.87, 0.06]} r={[0, -0.3, -0.10]} sc={0.92} />
          </group>
        )}

        {phase === 'spread' && (
          <group>
            <M m={rm.spreadSign} g={plane} p={[0, 0.45, 0.45]} s={[1.05, 0.42, 1]} sh={false} />
            <Umbrella rm={rm} silk={rm.oilTeal} p={[-0.54, 0.87, 0.06]} r={[0, 0.2, 0.10]} sc={0.72} openAmt={openUmb} />
            <Umbrella rm={rm} silk={rm.oilClaret} p={[-0.27, 0.87, -0.04]} r={[0, 0, 0.04]} sc={0.76} openAmt={openUmb} />
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0, 0.87, 0.04]} r={[0, 0, 0]} sc={0.88} openAmt={openUmb} />
            <Umbrella rm={rm} silk={rm.oilOchre} p={[0.27, 0.87, -0.04]} r={[0, 0, -0.04]} sc={0.76} openAmt={openUmb} />
            <Umbrella rm={rm} silk={rm.oilGreen} p={[0.54, 0.87, 0.06]} r={[0, -0.2, -0.10]} sc={0.72} openAmt={openUmb} />
          </group>
        )}
      </group>
    </group>
  );
};

// ZONE B (INTERIOR): 1705 Paris Silk Damask Salon & Wellington Study Desk (idea, worse, turn)
const ParisAndWellingtonStudy: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const pulse = Math.sin(f * 0.14) * 0.06;
  const flipT = ease(cl(lf / 24));
  return (
    <group>
      <M m={rm.parquetFloor} p={[13, -0.5, 0.8]} s={[7.4, 1, 12.2]} />
      <M m={rm.silkWall} p={[13, 1.9, -5.15]} s={[7.4, 3.8, 0.22]} />
      <M m={rm.silkWall} p={[9.4, 1.9, 0.8]} s={[0.22, 3.8, 12.0]} />
      <M m={rm.silkWall} p={[16.6, 1.9, 0.8]} s={[0.22, 3.8, 12.0]} />
      <M m={rm.parchment} p={[13, 3.75, 0.8]} s={[7.4, 0.32, 12.0]} />
      <M m={rm.salonBanner} g={plane} p={[12.0, 2.68, -4.96]} s={[2.8, 0.82, 1]} sh={false} />

      {/* Center Mahogany Desk at [12.0, 0, -1.0] with matte dark leather blotter */}
      <group position={[12.0, 0, -1.0]}>
        <M m={rm.mahogany} p={[0, 0.39, 0]} s={[1.86, 0.78, 0.82]} />
        <M m={rm.deskBlotter} p={[0, 0.79, 0]} s={[1.92, 0.04, 0.86]} />

        {phase === 'idea' && (
          <group>
            <M m={rm.ideaSign} g={plane} p={[0, 0.43, 0.42]} s={[1.02, 0.40, 1]} sh={false} />
            {/* 1705 Jean Marius dainty ladies' silk parasols */}
            <Umbrella rm={rm} silk={rm.parisRose} p={[-0.34, 0.81, 0]} r={[0, pulse, 0.10]} sc={0.84} />
            <Umbrella rm={rm} silk={rm.oilClaret} p={[0.34, 0.81, 0]} r={[0, -pulse, -0.10]} sc={0.84} />
          </group>
        )}

        {phase === 'worse' && (
          <group>
            <M m={rm.worseSign} g={plane} p={[0, 0.43, 0.42]} s={[1.02, 0.40, 1]} sh={false} />
            {/* Lord Wellington Official Edict Easel Plaque + Sealed Decree + Officer Baton */}
            <M m={rm.mahogany} p={[-0.24, 1.01, -0.08]} s={[0.64, 0.36, 0.06]} r={[-0.14, 0, 0]} />
            <M m={rm.edictSign} g={plane} p={[-0.24, 1.01, -0.045]} s={[0.58, 0.30, 1]} r={[-0.14, 0, 0]} sh={false} />
            <M m={rm.parchment} p={[0.32, 0.83, 0.06]} s={[0.48, 0.03, 0.36]} />
            <M m={rm.waxRed} g={cyl} p={[0.42, 0.86, 0.14]} s={[0.075, 0.03, 0.075]} />
          </group>
        )}

        {phase === 'turn' && (
          <group>
            <M m={rm.turnSign} g={plane} p={[0, 0.43, 0.42]} s={[1.02, 0.40, 1]} sh={false} />
            {/* Dark walnut perpetual calendar frame (1750 -> 1780) + dry stout umbrella */}
            <M m={rm.mahogany} p={[-0.36, 0.96, -0.02]} s={[0.56, 0.30, 0.10]} />
            <M m={rm.calendarSign} g={plane} p={[-0.36, 0.96, 0.035 + flipT * 0.002]} s={[0.50, 0.25, 1]} sh={false} />
            <Umbrella rm={rm} silk={rm.oilBlack} p={[0.28, 0.81, 0]} r={[0, flipT * 0.4, 0]} sc={1.04} />
          </group>
        )}
      </group>
    </group>
  );
};

type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const sh = shotAt(f);
  const {rm} = d;
  const inFleet = ['hook', 'mock', 'end'].includes(sh.name);
  const inArcade = ['problem', 'build1', 'deal', 'spread'].includes(sh.name);
  const inSalon = ['idea', 'worse', 'turn'].includes(sh.name);
  return (
    <>
      {inFleet && <FleetStreetSquare rm={rm} f={f} lf={sh.lf} phase={sh.name} isGold={tod === 'golden'} />}
      {inArcade && <StJamesArcade rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inSalon && <ParisAndWellingtonStudy rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
