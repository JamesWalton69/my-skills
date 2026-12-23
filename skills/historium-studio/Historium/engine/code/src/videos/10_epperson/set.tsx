// Set, props & textures for 10_epperson v2 (1905 SF Frosty Porch -> Neptune Beach Pier -> Federal Walnut Courtroom).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, cl, ease, W, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '10_epperson/voice.wav',
  bed: '10_epperson/bed.wav',
};

const INK = '#241726';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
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

// Dark weathered redwood porch planks for 1905 San Francisco veranda
function paintRedwoodPorch() {
  const t = drawWood('#4a2d24', {planks: 8, seed: 19});
  t.repeat.set(4, 4);
  return t;
}

// Painted white horizontal clapboard exterior house wall + chilly blue trim
function paintClapboard() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#dde6ee';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#9aa8b8';
  g.lineWidth = 3;
  for (let y = 0; y < 256; y += 28) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
  }
  const t = tex(c, true);
  t.repeat.set(3, 2);
  return t;
}

// Weathered silver-driftwood beach pier deck planking
function paintPierDeck() {
  const t = drawWood('#8a7e6e', {planks: 6, seed: 25});
  t.repeat.set(6, 7);
  return t;
}

// Dark walnut oak courtroom floorboards & emerald marble wainscoting
function paintCourtMarbleWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#533522';
  g.fillRect(0, 0, 256, 132);
  g.fillStyle = '#244a3c';
  g.fillRect(0, 132, 256, 124);
  g.strokeStyle = '#3d705c';
  g.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    g.beginPath(); g.moveTo(i * 18, 136); g.lineTo(i * 18 + 24, 252); g.stroke();
  }
  g.fillStyle = '#b98f32';
  g.fillRect(0, 128, 256, 8);
  const t = tex(c, true);
  t.repeat.set(5, 1);
  return t;
}

function paintCourtFloor() {
  const t = drawWood('#3b2418', {planks: 6, seed: 31});
  t.repeat.set(5, 6);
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
  redwoodFloor: THREE.MeshToonMaterial;
  redwoodBench: THREE.MeshToonMaterial;
  clapboard: THREE.MeshToonMaterial;
  pierDeck: THREE.MeshToonMaterial;
  oceanBlue: THREE.MeshToonMaterial;
  courtWall: THREE.MeshToonMaterial;
  courtFloor: THREE.MeshToonMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  walnutDark: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  clearGlass: THREE.MeshBasicMaterial;
  cherryRed: THREE.MeshToonMaterial;
  orangePop: THREE.MeshToonMaterial;
  limePop: THREE.MeshToonMaterial;
  chocBar: THREE.MeshToonMaterial;
  iceCrystal: THREE.MeshBasicMaterial;
  birchWood: THREE.MeshToonMaterial;
  creamIce: THREE.MeshToonMaterial;
  cobaltNight: THREE.MeshToonMaterial;
  coasterWhite: THREE.MeshToonMaterial;
  carnivalRed: THREE.MeshToonMaterial;
  frostSign: THREE.MeshToonMaterial;
  patentPlaque: THREE.MeshToonMaterial;
  messySign: THREE.MeshToonMaterial;
  brokeSign: THREE.MeshToonMaterial;
  courtBanner: THREE.MeshToonMaterial;
  goodHumorTag: THREE.MeshToonMaterial;
  popsicleTag: THREE.MeshToonMaterial;
  fiveCentBanner: THREE.MeshToonMaterial;
  pierHeader: THREE.MeshToonMaterial;
  unileverSign: THREE.MeshToonMaterial;
  endSign: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      redwoodFloor: toon({map: paintRedwoodPorch(), gradientMap: r}),
      redwoodBench: new THREE.MeshToonMaterial({color: '#462a20', gradientMap: r}),
      clapboard: new THREE.MeshToonMaterial({map: paintClapboard(), gradientMap: r}),
      pierDeck: toon({map: paintPierDeck(), gradientMap: r}),
      oceanBlue: toon({color: '#1b6e8c', gradientMap: r}),
      courtWall: toon({map: paintCourtMarbleWall(), gradientMap: r}),
      courtFloor: toon({map: paintCourtFloor(), gradientMap: r}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      walnutDark: new THREE.MeshToonMaterial({color: '#3a2216', gradientMap: r}),
      brass: new THREE.MeshToonMaterial({color: '#c99c30', gradientMap: r}),
      clearGlass: new THREE.MeshBasicMaterial({color: '#cfe9ff', transparent: true, opacity: 0.34, depthWrite: false}),
      cherryRed: new THREE.MeshToonMaterial({color: '#c92434', gradientMap: r}),
      orangePop: new THREE.MeshToonMaterial({color: '#e86e1c', gradientMap: r}),
      limePop: new THREE.MeshToonMaterial({color: '#52a832', gradientMap: r}),
      chocBar: new THREE.MeshToonMaterial({color: '#3d2116', gradientMap: r}),
      iceCrystal: new THREE.MeshBasicMaterial({color: '#dcf4ff'}),
      birchWood: new THREE.MeshToonMaterial({color: '#c9a672', gradientMap: r}),
      creamIce: new THREE.MeshToonMaterial({color: '#f2e8dc', gradientMap: r}),
      cobaltNight: new THREE.MeshToonMaterial({color: '#152542', gradientMap: r}),
      coasterWhite: toon({color: '#eaeef4', gradientMap: r}),
      carnivalRed: toon({color: '#be262a', gradientMap: r}),
      frostSign: new THREE.MeshToonMaterial({map: drawPlaque([['SF NIGHT · 28°F', 1.24, '#fbf3e0'], ['SODA + STICK LEFT OUT', 0.80, '#a6e4ff']], {w: 512, h: 256, bg: '#183254', border: INK}), gradientMap: r}),
      patentPlaque: new THREE.MeshToonMaterial({map: drawPlaque([['1924 · THE EPSICLE', 1.22, '#fbf3e0'], ['PATENTED FROZEN TREAT', 0.80, '#a6e4ff']], {w: 512, h: 256, bg: '#16424a', border: INK}), gradientMap: r}),
      messySign: toon({map: drawPlaque([['1905 DESSERT PLATES', 1.18, '#fbf3e0'], ['MESSY SPOONS & DRIPS', 0.82, '#ffd8b4']], {w: 512, h: 256, bg: '#68382c', border: INK}), gradientMap: r}),
      brokeSign: toon({map: drawPlaque([['EPSICLE CO. · BROKE', 1.18, '#fbf3e0'], ['LIQUIDATED ASSETS', 0.82, '#ffd8b4']], {w: 512, h: 256, bg: '#423836', border: INK}), gradientMap: r}),
      courtBanner: toon({map: drawPlaque([['1930s DESSERT COURT', 1.22, '#fbf3e0'], ['GOOD HUMOR vs POPSICLE', 0.80, '#f6e7b4']], {w: 768, h: 256, bg: '#224438', border: INK}), gradientMap: r}),
      goodHumorTag: toon({map: drawPlaque([['GOOD HUMOR', 1.22, '#fbf3e0'], ['ICE CREAM ONLY', 0.86, '#ffd8b4']], {w: 512, h: 256, bg: '#3e2318', border: INK}), gradientMap: r}),
      popsicleTag: toon({map: drawPlaque([['POPSICLE', 1.28, '#fbf3e0'], ['WATER TREATS ONLY', 0.84, '#ffe6b8']], {w: 512, h: 256, bg: '#a81e2c', border: INK}), gradientMap: r}),
      fiveCentBanner: toon({map: drawPlaque([['POPSICLE · 5¢', 1.32, '#fbf3e0'], ['NEPTUNE BEACH PIER · 1923', 0.78, '#ffe6b8']], {w: 768, h: 256, bg: '#be262a', border: INK}), gradientMap: r}),
      pierHeader: toon({map: drawPlaque([['NEPTUNE BEACH PIER', 1.24, '#fbf3e0'], ['SAN FRANCISCO BAY · BOARDWALK', 0.76, '#c8ecff']], {w: 768, h: 256, bg: '#164d68', border: INK}), gradientMap: r}),
      unileverSign: toon({map: drawPlaque([['UNILEVER · 1989', 1.26, '#fbf3e0'], ['RIVALS UNITED ON ICE', 0.82, '#c8ecff']], {w: 512, h: 256, bg: '#163868', border: INK}), gradientMap: r}),
      endSign: new THREE.MeshToonMaterial({map: drawPlaque([['1905 -> TODAY', 1.26, '#fbf3e0'], ['TWIN STICKS ON ONE STICK', 0.78, '#a6e4ff']], {w: 512, h: 256, bg: '#183254', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Twin cherry-orange popsicle that snaps neatly into separated halves when split > 0
const TwinPopsicle: React.FC<{rm: RMats; p?: V3; s?: number; split?: number; mat?: THREE.Material}> = ({
  rm, p = [0, 0, 0], s = 1, split = 0, mat,
}) => {
  const m = mat ?? rm.cherryRed;
  return (
    <group position={p} scale={[s, s, s]}>
      {/* Left half */}
      <group position={[-0.045 - split, 0, 0]} rotation={[0, 0, split * 1.4]}>
        <M m={rm.birchWood} p={[0, 0.08, 0]} s={[0.025, 0.16, 0.012]} />
        <M m={m} p={[0, 0.24, 0]} s={[0.075, 0.20, 0.042]} />
      </group>
      {/* Right half */}
      <group position={[0.045 + split, 0, 0]} rotation={[0, 0, -split * 1.4]}>
        <M m={rm.birchWood} p={[0, 0.08, 0]} s={[0.025, 0.16, 0.012]} />
        <M m={m} p={[0, 0.24, 0]} s={[0.075, 0.20, 0.042]} />
      </group>
    </group>
  );
};

// Zone B: 1905 San Francisco Frosted Clapboard Back Porch (`hook`, `idea`, `build1`, `end`)
const SanFranciscoPorch: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const kSolid = W('build1', 'जम');
  const kPat = W('build1', 'पेटेंट');
  const frozenFrac = phase === 'idea' ? 0 : phase === 'build1' ? ease(cl((lf - kSolid) / 18)) : 1;
  const patShow = phase === 'build1' ? ease(cl((lf - (kPat - 16)) / 14)) : 0;

  const kSnap = W('end', 'टूटें');
  const endSplit = phase === 'end' ? ease(cl((lf - kSnap) / 14)) * 0.08 : 0;

  return (
    <group>
      <M m={rm.redwoodFloor} g={plane} p={[13.0, 0, 0.4]} s={[6.4, 11.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.clapboard} p={[13.0, 1.8, -5.15]} s={[6.4, 3.6, 0.2]} sh={false} />
      <M m={rm.clapboard} p={[9.95, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.clapboard} p={[16.0, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.redwoodBench} p={[13.0, 3.6, 0.4]} s={[6.4, 0.2, 11.6]} />
      {/* Chilly Frosted Night Window behind table */}
      <M m={rm.cobaltNight} p={[13.2, 2.0, -5.02]} s={[2.1, 1.45, 0.05]} />
      <M m={rm.clapboard} p={[13.2, 2.0, -4.98]} s={[0.08, 1.45, 0.06]} />
      <M m={rm.clapboard} p={[13.2, 2.0, -4.98]} s={[2.1, 0.08, 0.06]} />
      {/* White Porch Balustrade Rail behind table */}
      <M m={rm.clapboard} p={[13.0, 0.92, -3.7]} s={[5.8, 0.08, 0.12]} />
      {[-2.2, -1.2, -0.2, 0.8, 1.8, 2.8].map((rx, i) => (
        <M key={i} m={rm.clapboard} p={[12.8 + rx, 0.46, -3.7]} s={[0.08, 0.92, 0.08]} />
      ))}

      {/* Redwood Porch Table at [12.0, 0, -1.0] (dark bare MeshToonMaterial, height 0.78m) */}
      <group position={[12.0, 0, -1.0]}>
        <M m={rm.redwoodBench} p={[0, 0.39, 0]} s={[1.85, 0.78, 0.76]} />

        {/* Left Thermometer Gage dropping to 28°F */}
        <group position={[-0.65, 0.96, -0.15]}>
          <M m={rm.clapboard} p={[0, 0, 0]} s={[0.14, 0.36, 0.04]} />
          <M m={rm.cobaltNight} g={cyl} p={[0, -0.05, 0.025]} s={[0.022, 0.22 - frozenFrac * 0.08, 0.022]} />
        </group>

        {/* Hero 1905 Frosted Tumbler & Wooden Stick */}
        {(phase === 'hook' || phase === 'idea' || phase === 'build1' || phase === 'end') && (
          <group position={[phase === 'end' ? -0.34 : 0.0, 0.78, 0.02]}>
            {/* Vibrant cherry soda / frozen crystal core */}
            <M m={rm.cherryRed} g={cyl} p={[0, 0.13, 0]} s={[0.088, 0.24, 0.088]} />
            {/* Crystalline frozen crust blooms once frozen */}
            {frozenFrac > 0.1 && (
              <M m={rm.iceCrystal} g={cyl} p={[0, 0.22, 0]} s={[0.095, 0.04 * frozenFrac, 0.095]} sh={false} />
            )}
            {/* Wooden stirring stick projecting clearly out top */}
            <M m={rm.birchWood} p={[0, 0.26, 0]} s={[0.028, 0.28, 0.014]} r={[0, 0, phase === 'idea' ? Math.sin(f * 0.18) * 0.18 : 0.05]} />
            {/* Frosted Clear Tumbler Outer Cylinder */}
            <M m={rm.clearGlass} g={cyl} p={[0, 0.14, 0]} s={[0.105, 0.28, 0.105]} sh={false} rc={false} />
          </group>
        )}

        {/* Phase-specific Porch Table Signage & End Callback Twin Pop */}
        {phase === 'hook' && (
          <group position={[0, 0.50, 0.39]}>
            <M m={rm.cobaltNight} p={[0, 0, -0.015]} s={[0.92, 0.34, 0.02]} />
            <M m={rm.frostSign} g={plane} p={[0, 0, 0.0]} s={[0.88, 0.30, 1]} sh={false} />
          </group>
        )}
        {phase === 'build1' && patShow > 0.05 && (
          <group position={[0.32, 0.94 + patShow * 0.08, -0.02]} rotation={[0, -0.14, 0]}>
            <M m={rm.walnutDark} p={[0, 0, -0.02]} s={[0.50, 0.28, 0.03]} />
            <M m={rm.patentPlaque} g={plane} p={[0, 0, 0]} s={[0.46, 0.24, 1]} sh={false} />
          </group>
        )}
        {phase === 'end' && (
          <group>
            <TwinPopsicle rm={rm} p={[0.38, 0.80, 0.02]} s={1.25} split={endSplit} />
            <group position={[0, 0.50, 0.39]}>
              <M m={rm.cobaltNight} p={[0, 0, -0.015]} s={[0.96, 0.34, 0.02]} />
              <M m={rm.endSign} g={plane} p={[0, 0, 0.0]} s={[0.92, 0.30, 1]} sh={false} />
            </group>
          </group>
        )}
      </group>

      {/* Subtle Night Frost Motes */}
      {Array.from({length: 28}, (_, i) => (
        <M
          key={i}
          m={rm.iceCrystal}
          g={sph}
          p={[10.5 + hash(i * 3) * 4.5, 2.8 - ((f * 0.03 + hash(i * 7) * 2.8) % 2.8), -3.2 + hash(i * 11) * 3.8]}
          s={[0.016, 0.016, 0.016]}
          sh={false}
          rc={false}
        />
      ))}
    </group>
  );
};

// Zone A: 1930s Federal Walnut & Emerald-Marble Supreme Courtroom (`worse`, `turn`)
const WalnutCourtroom: React.FC<{rm: RMats; lf: number; phase: string}> = ({rm, lf, phase}) => {
  const kSplit = W('turn', 'बंटवारा');
  const splitOpen = phase === 'turn' ? ease(cl((lf - kSplit) / 16)) : 0;

  return (
    <group>
      <M m={rm.courtFloor} g={plane} p={[-15.0, 0, 3.2]} s={[12.5, 18.0, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.courtWall} p={[-15.0, 2.0, -5.35]} s={[12.5, 4.0, 0.2]} sh={false} />
      <M m={rm.courtWall} p={[-21.1, 2.0, 3.2]} s={[0.2, 4.0, 18.0]} sh={false} />
      <M m={rm.courtWall} p={[-8.9, 2.0, 3.2]} s={[0.2, 4.0, 18.0]} sh={false} />
      <M m={rm.walnutDark} p={[-15.0, 4.0, 3.2]} s={[12.5, 0.2, 18.0]} />

      {/* Judicial fluted columns + overhead brass banner */}
      {[-18.8, -11.2].map((cx, i) => (
        <M key={i} m={rm.walnutDark} g={cyl} p={[cx, 2.0, -4.9]} s={[0.22, 4.0, 0.22]} />
      ))}
      <M m={rm.courtBanner} g={plane} p={[-15.0, 2.95, -5.2]} s={[3.5, 0.95, 1]} sh={false} />

      {/* Background High Judge Bench */}
      <M m={rm.walnutDark} p={[-15.0, 0.62, -3.95]} s={[2.6, 1.24, 0.85]} />
      <M m={rm.brass} p={[-15.0, 1.26, -3.55]} s={[2.65, 0.06, 0.1]} />

      {/* Foreground Brass-Split Dessert Evidence Bench [-15.0, 0, -1.35] */}
      <group position={[-15.0, 0, -1.35]}>
        <M m={rm.walnutDark} p={[0, 0.44, 0]} s={[1.85, 0.88, 0.78]} />
        {/* Brass Justice Scale Pillar in center */}
        <M m={rm.brass} g={cyl} p={[0, 1.15, 0]} s={[0.035, 0.56, 0.035]} />
        <M m={rm.brass} p={[0, 1.42, 0]} s={[0.92, 0.035, 0.035]} />
        {/* Left: Good Humor Chocolate Ice Cream Bar */}
        <group position={[-0.45 - splitOpen * 0.06, 0.88, 0]}>
          <M m={rm.chocBar} p={[0, 0.18, 0]} s={[0.16, 0.22, 0.06]} />
          <M m={rm.birchWood} p={[0, 0.04, 0]} s={[0.03, 0.12, 0.015]} />
          <M m={rm.goodHumorTag} g={plane} p={[0, -0.26, 0.40]} s={[0.66, 0.34, 1]} sh={false} />
        </group>
        {/* Right: Popsicle Water-Based Fruit Pop */}
        <group position={[0.45 + splitOpen * 0.06, 0.88, 0]}>
          <TwinPopsicle rm={rm} p={[0, 0, 0]} s={1.05} split={0} />
          <M m={rm.popsicleTag} g={plane} p={[0, -0.26, 0.40]} s={[0.66, 0.34, 1]} sh={false} />
        </group>
      </group>
    </group>
  );
};

// Zone C: 1923-1989 Sunny Neptune Beach Ocean Pier & Amusement Park (`problem`, `mock`, `deal`, `spread`)
const NeptuneBoardwalkPier: React.FC<{rm: RMats; f: number; lf: number; phase: string; isGolden: boolean}> = ({
  rm, f, lf, phase, isGolden,
}) => {
  const wheelRot = f * 0.018;
  const kDrip = W('problem', 'कांटों');
  const dripAmt = phase === 'problem' ? ease(cl((lf - kDrip) / 18)) : 0;

  const kSnap = W('deal', 'जुड़वां');
  const popSplit = phase === 'deal' ? ease(cl((lf - kSnap) / 14)) * 0.10 : 0;

  return (
    <group>
      <mesh geometry={new THREE.CylinderGeometry(160, 160, 130, 36, 1, true)} material={isGolden ? rm.skyGold : rm.skyDay} position={[0, 50, 19]} />
      <mesh geometry={new THREE.CircleGeometry(160, 28)} material={rm.skyDay} rotation={[Math.PI / 2, 0, 0]} position={[0, 115, 19]} />

      {/* Pacific Ocean expanse beyond pier & driftwood pier planking */}
      <M m={rm.oceanBlue} g={plane} p={[0, -0.05, 8]} s={[70, 30, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.pierDeck} g={plane} p={[0, 0, 21.5]} s={[70, 26, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />

      {/* Amusement Pier Silhouette Backdrop along z=12.6: Rotating Ferris Wheel + Wooden Rollercoaster Arches */}
      <group position={[0, 0, 12.6]}>
        {/* Pier Wooden Railing */}
        <M m={rm.walnutDark} p={[0, 0.9, 0.4]} s={[15.0, 0.1, 0.15]} />
        {/* Animated Spinning Ferris Wheel at x=-3.6 */}
        <group position={[-3.6, 4.1, 0]}>
          <group rotation={[0, 0, wheelRot]}>
            <M m={rm.coasterWhite} p={[0, 0, 0]} s={[0.14, 5.2, 0.14]} />
            <M m={rm.coasterWhite} p={[0, 0, 0]} s={[5.2, 0.14, 0.14]} />
            <M m={rm.coasterWhite} p={[0, 0, 0]} s={[0.14, 5.2, 0.14]} r={[0, 0, Math.PI / 4]} />
            <M m={rm.coasterWhite} p={[0, 0, 0]} s={[0.14, 5.2, 0.14]} r={[0, 0, -Math.PI / 4]} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <M key={i} m={i % 2 === 0 ? rm.carnivalRed : rm.orangePop} p={[Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0.12]} s={[0.35, 0.35, 0.25]} />
              );
            })}
          </group>
          <M m={rm.coasterWhite} p={[-0.9, -2.0, -0.2]} s={[0.18, 4.2, 0.18]} r={[0, 0, -0.2]} />
          <M m={rm.coasterWhite} p={[0.9, -2.0, -0.2]} s={[0.18, 4.2, 0.18]} r={[0, 0, 0.2]} />
        </group>

        {/* Wooden Roller Coaster Arches at x=+3.2 */}
        {[1.5, 2.7, 3.9, 5.1].map((rx, i) => (
          <M key={i} m={rm.coasterWhite} p={[rx, 2.2 + (i % 2) * 1.1, -0.2]} s={[0.2, 4.4 + (i % 2) * 2.2, 0.2]} />
        ))}
        <M m={rm.carnivalRed} p={[3.3, 4.5, -0.15]} s={[4.4, 0.28, 0.25]} r={[0, 0, 0.22]} />
        <M m={phase === 'deal' ? rm.fiveCentBanner : rm.pierHeader} g={plane} p={[0.1, 3.2, 0.5]} s={[4.2, 1.05, 1]} sh={false} />
      </group>

      {/* Pier Stand / Plinth at [0, 0, 17.95] adapting cleanly per shot */}
      <group position={[0, 0, 17.95]}>
        <M m={rm.coasterWhite} p={[0, 0.45, 0]} s={[2.4, 0.90, 0.90]} />
        {phase === 'problem' && (
          <group>
            <M m={rm.messySign} g={plane} p={[0, 0.52, 0.465]} s={[1.1, 0.42, 1]} sh={false} />
            {/* Plates & dripping bowls overflowing */}
            {[-0.6, 0.0, 0.6].map((bx, i) => (
              <group key={i} position={[bx, 0.91, 0]}>
                <M m={rm.creamIce} g={cyl} p={[0, 0.04, 0]} s={[0.20, 0.05, 0.20]} />
                <M m={rm.cherryRed} g={sph} p={[0, 0.11, 0]} s={[0.14, 0.10 - dripAmt * 0.05, 0.14]} />
                <M m={rm.cherryRed} g={cyl} p={[0, -0.02, 0.18]} s={[0.12 + dripAmt * 0.08, 0.015, 0.12 + dripAmt * 0.08]} />
              </group>
            ))}
          </group>
        )}

        {phase === 'mock' && (
          <group>
            <M m={rm.brokeSign} g={plane} p={[0, 0.52, 0.465]} s={[1.15, 0.42, 1]} sh={false} />
            <M m={rm.birchWood} p={[-0.4, 1.1, 0]} s={[0.45, 0.38, 0.38]} />
            <M m={rm.walnutDark} p={[0.45, 1.04, 0]} s={[0.40, 0.26, 0.34]} />
          </group>
        )}

        {phase === 'deal' && (
          <group>
            <M m={rm.carnivalRed} p={[0, 0.45, 0]} s={[2.42, 0.92, 0.92]} />
            <M m={rm.fiveCentBanner} g={plane} p={[0, 0.54, 0.475]} s={[1.35, 0.44, 1]} sh={false} />
            {/* Colorful Row of 5¢ Fruity Twin Popsicles + Hero Snap in Center! */}
            <TwinPopsicle rm={rm} p={[-0.75, 0.92, 0]} s={1.15} mat={rm.orangePop} />
            <TwinPopsicle rm={rm} p={[0.0, 0.96, 0.05]} s={1.45} split={popSplit} mat={rm.cherryRed} />
            <TwinPopsicle rm={rm} p={[0.75, 0.92, 0]} s={1.15} mat={rm.limePop} />
          </group>
        )}

        {phase === 'spread' && (
          <group>
            <M m={rm.cobaltNight} p={[0, 0.45, 0]} s={[2.45, 0.92, 0.92]} />
            <M m={rm.unileverSign} g={plane} p={[0, 0.54, 0.475]} s={[1.25, 0.42, 1]} sh={false} />
            {/* Frosted illuminated glass top containing united Good Humor Bars + Twin Pops */}
            <M m={rm.iceCrystal} p={[0, 0.94, 0]} s={[2.1, 0.06, 0.72]} sh={false} />
            {[-0.7, -0.35].map((gx, i) => (
              <M key={i} m={rm.chocBar} p={[gx, 1.08, 0]} s={[0.14, 0.24, 0.06]} />
            ))}
            {[0.25, 0.65].map((px, i) => (
              <TwinPopsicle key={i} rm={rm} p={[px, 0.96, 0]} s={1.1} mat={i === 0 ? rm.cherryRed : rm.orangePop} />
            ))}
            <M m={rm.clearGlass} p={[0, 1.12, 0]} s={[2.15, 0.42, 0.76]} sh={false} rc={false} />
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
  const inPorch = ['hook', 'idea', 'build1', 'end'].includes(sh.name);
  const inCourt = ['worse', 'turn'].includes(sh.name);
  const inBoardwalk = ['problem', 'mock', 'deal', 'spread'].includes(sh.name);
  return (
    <>
      {inPorch && <SanFranciscoPorch rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inCourt && <WalnutCourtroom rm={rm} lf={sh.lf} phase={sh.name} />}
      {inBoardwalk && <NeptuneBoardwalkPier rm={rm} f={f} lf={sh.lf} phase={sh.name} isGolden={tod === 'golden'} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
