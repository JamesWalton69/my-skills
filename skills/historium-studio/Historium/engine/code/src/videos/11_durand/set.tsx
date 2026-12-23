// Set, props & textures for 11_durand v2 (1810 Napoleonic Army Camp -> Stone Blacksmith Forge -> Brick Herringbone Deli).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawBrick, drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, cl, ease, W, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '11_durand/voice.wav',
  bed: '11_durand/bed.wav',
};

const INK = '#241726';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const cone = new THREE.CylinderGeometry(0.06, 1, 1, 4);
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

// Olive-green & churned mud Napoleonic army meadow
function paintCampMeadow() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#4e5d34';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 200; i++) {
    g.fillStyle = i % 2 === 0 ? '#5b6c3e' : '#404a2b';
    g.beginPath(); g.arc(hash(i * 2.1) * 256, hash(i * 5.3) * 256, 5 + hash(i) * 11, 0, 7); g.fill();
  }
  const t = tex(c, true);
  t.repeat.set(7, 7);
  return t;
}

// Ash-grey basalt stone blacksmith forge floor & wall (warm soot charcoal, zero blue cast)
function paintForgeStone() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#383432';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#201e1d';
  g.lineWidth = 4;
  for (let y = 0; y < 256; y += 48) {
    const off = (y / 48) % 2 === 0 ? 0 : 40;
    for (let x = -40; x < 256; x += 80) g.strokeRect(x + off, y, 80, 48);
  }
  const t = tex(c, true);
  t.repeat.set(3, 3);
  return t;
}

// Red-quarry brick herringbone corner deli floor
function paintHerringboneDeli() {
  const t = drawBrick('#7d3e2e', '#45241c');
  t.repeat.set(5, 6);
  return t;
}

// Mustard-ochre pressed-tin deli wainscot wall
function paintDeliWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#9f7c3c';
  g.fillRect(0, 0, 256, 148);
  g.strokeStyle = '#755926';
  g.lineWidth = 3;
  for (let y = 0; y < 148; y += 37) {
    for (let x = 0; x < 256; x += 37) g.strokeRect(x + 3, y + 3, 31, 31);
  }
  g.fillStyle = '#4f2c1b';
  g.fillRect(0, 148, 256, 108);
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
  campMeadow: THREE.MeshToonMaterial;
  tentCanvas: THREE.MeshToonMaterial;
  tentOlive: THREE.MeshToonMaterial;
  forgeStone: THREE.MeshToonMaterial;
  anvilIron: THREE.MeshToonMaterial;
  deliBrick: THREE.MeshToonMaterial;
  deliWall: THREE.MeshToonMaterial;
  oakDark: THREE.MeshToonMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  tinCan: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  steelBlade: THREE.MeshToonMaterial;
  meatBrown: THREE.MeshToonMaterial;
  emberGlow: THREE.MeshBasicMaterial;
  solderSilver: THREE.MeshBasicMaterial;
  goldEagle: THREE.MeshToonMaterial;
  noOpenerSign: THREE.MeshToonMaterial;
  campBanner: THREE.MeshToonMaterial;
  durandPatent: THREE.MeshToonMaterial;
  weightTag: THREE.MeshToonMaterial;
  forgeSign: THREE.MeshToonMaterial;
  warnerSign: THREE.MeshToonMaterial;
  chiselSign: THREE.MeshToonMaterial;
  jaggedSign: THREE.MeshToonMaterial;
  deliBanner: THREE.MeshToonMaterial;
  safeDeliSign: THREE.MeshToonMaterial;
  crankSign: THREE.MeshToonMaterial;
  endSign: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      campMeadow: toon({map: paintCampMeadow(), gradientMap: r}),
      tentCanvas: toon({color: '#ded5bd', gradientMap: r}),
      tentOlive: toon({color: '#465436', gradientMap: r}),
      forgeStone: new THREE.MeshToonMaterial({map: paintForgeStone(), gradientMap: r}),
      anvilIron: new THREE.MeshToonMaterial({color: '#252830', gradientMap: r}),
      deliBrick: toon({map: paintHerringboneDeli(), gradientMap: r}),
      deliWall: toon({map: paintDeliWall(), gradientMap: r}),
      oakDark: toon({map: drawWood('#4a2c1c', {planks: 4, seed: 13}), gradientMap: r}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      tinCan: new THREE.MeshToonMaterial({color: '#6e7682', gradientMap: r}),
      brass: new THREE.MeshToonMaterial({color: '#b88b2c', gradientMap: r}),
      steelBlade: new THREE.MeshToonMaterial({color: '#bac2ce', gradientMap: r}),
      meatBrown: new THREE.MeshToonMaterial({color: '#823426', gradientMap: r}),
      emberGlow: new THREE.MeshBasicMaterial({color: '#ff6a1c'}),
      solderSilver: new THREE.MeshBasicMaterial({color: '#ffe29c'}),
      goldEagle: toon({color: '#d4a632', gradientMap: r}),
      noOpenerSign: toon({map: drawPlaque([['50 YEARS', 1.32, '#fbf3e0'], ['NO CAN OPENER YET', 0.80, '#f6d8a6']], {w: 512, h: 256, bg: '#3e291c', border: INK}), gradientMap: r}),
      campBanner: toon({map: drawPlaque([['NAPOLEON ARMY · 1810', 1.18, '#fbf3e0'], ['FRENCH RATIONS SUPPLY', 0.80, '#ffe6b8']], {w: 768, h: 256, bg: '#2f4528', border: INK}), gradientMap: r}),
      durandPatent: toon({map: drawPlaque([['DURAND · 1810 PATENT', 1.16, '#fbf3e0'], ['WROUGHT-IRON SEALED TIN', 0.78, '#f6d8a6']], {w: 512, h: 256, bg: '#2c3d52', border: INK}), gradientMap: r}),
      weightTag: toon({map: drawPlaque([['CAN HEAVIER', 1.24, '#fbf3e0'], ['THAN MEAT INSIDE', 0.84, '#ffe0b4']], {w: 512, h: 256, bg: '#5a281e', border: INK}), gradientMap: r}),
      forgeSign: new THREE.MeshToonMaterial({map: drawPlaque([['6 CANS PER HOUR', 1.22, '#fbf3e0'], ['HAND SOLDERED IRON', 0.80, '#ffd8b4']], {w: 512, h: 256, bg: '#16181e', border: INK}), gradientMap: r}),
      warnerSign: new THREE.MeshToonMaterial({map: drawPlaque([['EZRA WARNER · 1858', 1.18, '#fbf3e0'], ['CURVED BLADE + GUARD', 0.80, '#a6e4ff']], {w: 512, h: 256, bg: '#0c222b', border: INK}), gradientMap: r}),
      chiselSign: toon({map: drawPlaque([['CHISEL & HAMMER', 1.20, '#fbf3e0'], ['STAMPED ON CAN LABEL', 0.80, '#f6d8a6']], {w: 512, h: 256, bg: '#5e351e', border: INK}), gradientMap: r}),
      jaggedSign: toon({map: drawPlaque([['1840s · 60 CANS/HR', 1.20, '#fbf3e0'], ['DANGEROUS JAGGED RIMS', 0.78, '#ffb8a6']], {w: 512, h: 256, bg: '#781d22', border: INK}), gradientMap: r}),
      deliBanner: toon({map: drawPlaque([['CORNER PROVISIONS · 1858', 1.16, '#fbf3e0'], ['CANNED GOODS & GROCERY', 0.80, '#ffe6b8']], {w: 768, h: 256, bg: '#4e2c1a', border: INK}), gradientMap: r}),
      safeDeliSign: toon({map: drawPlaque([['OPENED AT COUNTER', 1.18, '#fbf3e0'], ['SAFE CLEAN EDGES', 0.84, '#c8ffdc']], {w: 512, h: 256, bg: '#1d4c32', border: INK}), gradientMap: r}),
      crankSign: toon({map: drawPlaque([['1870 WHEEL -> 1925', 1.20, '#fbf3e0'], ['SERRATED DOUBLE CRANK', 0.78, '#c8ecff']], {w: 512, h: 256, bg: '#1e3554', border: INK}), gradientMap: r}),
      endSign: toon({map: drawPlaque([['1810 -> TODAY', 1.26, '#fbf3e0'], ['CHISEL TO SMOOTH CRANK', 0.80, '#f6e7b4']], {w: 512, h: 256, bg: '#3e291c', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Reusable Heavy Tin Can (`sc` scales height/radius, `jagged` adds sharp uneven top triangles)
const IronCan: React.FC<{rm: RMats; p?: V3; sc?: number; jagged?: boolean; cleanLid?: boolean}> = ({
  rm, p = [0, 0, 0], sc = 1, jagged = false, cleanLid = false,
}) => (
  <group position={p} scale={[sc, sc, sc]}>
    <M m={rm.tinCan} g={cyl} p={[0, 0.14, 0]} s={[0.10, 0.28, 0.10]} />
    <M m={rm.brass} g={cyl} p={[0, 0.03, 0]} s={[0.105, 0.025, 0.105]} />
    <M m={rm.brass} g={cyl} p={[0, 0.26, 0]} s={[0.105, 0.025, 0.105]} />
    {jagged && [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <M key={i} m={rm.steelBlade} g={cone} p={[Math.cos(a) * 0.07, 0.30, Math.sin(a) * 0.07]} s={[0.025, 0.07, 0.025]} />
      );
    })}
    {cleanLid && (
      <M m={rm.steelBlade} g={cyl} p={[0.07, 0.29, 0]} s={[0.085, 0.015, 0.085]} r={[0, 0, -0.75]} />
    )}
  </group>
);

// Zone C: 1810 Napoleonic Olive-Canvas Army Camp (`hook`, `problem`, `idea`)
const NapoleonicCamp: React.FC<{rm: RMats; f: number; lf: number; phase: string; isGolden: boolean}> = ({
  rm, f, lf, phase, isGolden,
}) => {
  const hammerSwing = phase === 'hook' ? Math.abs(Math.sin(f * 0.28)) * 0.16 : 0;
  const kMeat = W('idea', 'मांस');
  const scaleTilt = phase === 'idea' ? ease(cl((lf - (kMeat - 10)) / 18)) * 0.34 : 0;

  return (
    <group>
      <mesh geometry={new THREE.CylinderGeometry(160, 160, 130, 36, 1, true)} material={isGolden ? rm.skyGold : rm.skyDay} position={[0, 50, 19]} />
      <mesh geometry={new THREE.CircleGeometry(160, 28)} material={rm.skyDay} rotation={[Math.PI / 2, 0, 0]} position={[0, 115, 19]} />
      <M m={rm.campMeadow} g={plane} p={[0, 0, 19]} s={[70, 50, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />

      {/* Pitched Triangular French Army Campaign Tents along z=12.6 */}
      <group position={[0, 0, 12.6]}>
        {[-3.4, 3.4].map((tx, i) => (
          <group key={i} position={[tx, 0, 0]}>
            <M m={i === 0 ? rm.tentCanvas : rm.tentOlive} g={cone} p={[0, 2.2, 0]} s={[3.2, 4.4, 3.2]} r={[0, Math.PI / 4, 0]} />
            <M m={rm.brass} g={cyl} p={[0, 4.7, 0]} s={[0.05, 0.65, 0.05]} />
          </group>
        ))}
        <M m={rm.oakDark} p={[0, 1.8, -0.2]} s={[7.8, 3.6, 0.3]} />
        <M m={rm.campBanner} g={plane} p={[0, 2.6, 0.1]} s={[4.4, 1.15, 1]} sh={false} />
      </group>

      {/* Stump & Ration Display Stand [0, 0, 17.95] */}
      <group position={[0, 0, 17.95]}>
        <M m={rm.oakDark} p={[0, 0.42, 0]} s={[2.1, 0.84, 0.90]} />
        {phase === 'hook' && (
          <group>
            <M m={rm.noOpenerSign} g={plane} p={[0, 0.48, 0.465]} s={[1.05, 0.42, 1]} sh={false} />
            <IronCan rm={rm} p={[-0.18, 0.84, 0]} sc={1.25} />
            {/* Steel Chisel & Rising/Striking Mallet */}
            <M m={rm.steelBlade} p={[0.08, 1.12, 0]} s={[0.035, 0.24, 0.035]} r={[0, 0, 0.28]} />
            <group position={[0.26, 1.18 + hammerSwing, 0]} rotation={[0, 0, -hammerSwing * 2.2]}>
              <M m={rm.oakDark} p={[0.14, -0.04, 0]} s={[0.32, 0.035, 0.035]} />
              <M m={rm.anvilIron} p={[0, 0.02, 0]} s={[0.14, 0.09, 0.09]} />
            </group>
          </group>
        )}

        {phase === 'problem' && (
          <group>
            <M m={rm.durandPatent} g={plane} p={[0, 0.48, 0.465]} s={[1.1, 0.42, 1]} sh={false} />
            <IronCan rm={rm} p={[0, 0.84, 0]} sc={1.35} />
          </group>
        )}

        {phase === 'idea' && (
          <group>
            <M m={rm.weightTag} g={plane} p={[0, 0.48, 0.465]} s={[1.05, 0.42, 1]} sh={false} />
            <M m={rm.brass} g={cyl} p={[0, 1.12, 0]} s={[0.04, 0.56, 0.04]} />
            {/* Tilted Brass Balance Beam: Left Iron Can heavier than Right Preserved Meat! */}
            <group position={[0, 1.38, 0]} rotation={[0, 0, scaleTilt]}>
              <M m={rm.brass} p={[0, 0, 0]} s={[1.15, 0.035, 0.035]} />
              <IronCan rm={rm} p={[-0.48, -0.24, 0]} sc={0.92} />
              <M m={rm.meatBrown} p={[0.48, -0.14, 0]} s={[0.22, 0.14, 0.18]} />
            </group>
          </group>
        )}
      </group>
    </group>
  );
};

// Zone B: 1810-1858 Ash-Stone Blacksmith Solder Forge (`build1`, `turn`)
const BlacksmithForge: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const kBlade = W('turn', 'ब्लेड');
  const bladeSpin = phase === 'turn' ? cl((lf - (kBlade - 10)) / 24) * Math.PI * 1.8 : 0;

  return (
    <group>
      <M m={rm.forgeStone} g={plane} p={[13.0, 0, 0.4]} s={[6.4, 11.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.forgeStone} p={[13.0, 1.8, -5.15]} s={[6.4, 3.6, 0.2]} sh={false} />
      <M m={rm.forgeStone} p={[9.95, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.forgeStone} p={[16.0, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.oakDark} p={[13.0, 3.6, 0.4]} s={[6.4, 0.2, 11.6]} />
      {/* Forge Coal Hearth */}
      <M m={rm.anvilIron} p={[14.2, 1.1, -4.6]} s={[2.1, 2.2, 0.85]} />
      <M m={rm.emberGlow} p={[14.2, 0.45, -4.15]} s={[0.95, 0.48, 0.08]} sh={false} />

      {/* Blackened Anvil Workbench at [12.0, 0, -1.0] */}
      <group position={[12.0, 0, -1.0]}>
        <M m={rm.anvilIron} p={[0, 0.40, 0]} s={[1.85, 0.80, 0.78]} />
        {phase === 'build1' && (
          <group>
            <M m={rm.forgeSign} g={plane} p={[0, 0.52, 0.40]} s={[0.95, 0.34, 1]} sh={false} />
            {[-0.45, -0.15, 0.15, 0.45].map((cx, i) => (
              <IronCan key={i} rm={rm} p={[cx, 0.80, -0.05]} sc={0.85} />
            ))}
            {/* Glowing hot soldering iron & molten solder joint */}
            <M m={rm.solderSilver} p={[0.15, 0.94 + Math.sin(f * 0.2) * 0.03, 0.08]} s={[0.24, 0.03, 0.03]} r={[0, 0, -0.45]} sh={false} />
          </group>
        )}

        {phase === 'turn' && (
          <group>
            <M m={rm.warnerSign} g={plane} p={[0, 0.52, 0.40]} s={[0.98, 0.34, 1]} sh={false} />
            <IronCan rm={rm} p={[-0.18, 0.80, 0]} sc={1.15} cleanLid />
            {/* 1858 Ezra Warner Bayonet Hooked Blade + Metal Rim Guard revolving smoothly */}
            <group position={[-0.18, 1.12, 0]} rotation={[0, bladeSpin, 0]}>
              <M m={rm.brass} p={[0.12, 0.06, 0]} s={[0.20, 0.04, 0.04]} />
              <M m={rm.steelBlade} p={[0.04, -0.04, 0]} s={[0.03, 0.14, 0.03]} r={[0, 0, -0.4]} />
              <M m={rm.steelBlade} p={[0.08, 0.02, 0]} s={[0.07, 0.03, 0.06]} />
            </group>
          </group>
        )}
      </group>
    </group>
  );
};

// Zone A: 1858 Red-Brick Herringbone Corner Deli (`mock`, `worse`, `deal`, `spread`, `end`)
const CornerBrickDeli: React.FC<{rm: RMats; f: number; phase: string}> = ({rm, f, phase}) => {
  const crankSpin = f * 0.14;
  return (
    <group>
      <M m={rm.deliBrick} g={plane} p={[-15.0, 0, 3.2]} s={[12.5, 18.0, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.deliWall} p={[-15.0, 1.95, -5.35]} s={[12.5, 3.9, 0.2]} sh={false} />
      <M m={rm.deliWall} p={[-21.1, 1.95, 3.2]} s={[0.2, 3.9, 18.0]} sh={false} />
      <M m={rm.deliWall} p={[-8.9, 1.95, 3.2]} s={[0.2, 3.9, 18.0]} sh={false} />
      <M m={rm.oakDark} p={[-15.0, 3.9, 3.2]} s={[12.5, 0.2, 18.0]} />
      {/* Background Deli Shelving stacked with silver tins */}
      <M m={rm.oakDark} p={[-15.0, 1.5, -4.9]} s={[6.2, 1.8, 0.45]} />
      <M m={rm.deliBanner} g={plane} p={[-15.0, 2.95, -5.2]} s={[3.5, 0.95, 1]} sh={false} />

      {/* Oak Corner Deli Counter at [-15.0, 0, -1.35] */}
      <group position={[-15.0, 0, -1.35]}>
        <M m={rm.oakDark} p={[0, 0.44, 0]} s={[1.85, 0.88, 0.78]} />

        {phase === 'mock' && (
          <group>
            <M m={rm.chiselSign} g={plane} p={[0, 0.50, 0.40]} s={[1.05, 0.42, 1]} sh={false} />
            <IronCan rm={rm} p={[-0.25, 0.88, 0]} sc={1.1} />
            <M m={rm.steelBlade} p={[0.10, 1.05, 0]} s={[0.03, 0.24, 0.03]} r={[0, 0, 0.35]} />
            <M m={rm.oakDark} p={[0.35, 0.96, 0.08]} s={[0.24, 0.06, 0.08]} r={[0, 0.4, 0]} />
          </group>
        )}

        {phase === 'worse' && (
          <group>
            <M m={rm.jaggedSign} g={plane} p={[0, 0.50, 0.40]} s={[1.05, 0.42, 1]} sh={false} />
            {[-0.45, 0.0, 0.45].map((cx, i) => (
              <IronCan key={i} rm={rm} p={[cx, 0.88, 0]} sc={0.95} jagged />
            ))}
          </group>
        )}

        {phase === 'deal' && (
          <group>
            <M m={rm.safeDeliSign} g={plane} p={[0, 0.50, 0.40]} s={[1.05, 0.42, 1]} sh={false} />
            {[-0.45, 0.0, 0.45].map((cx, i) => (
              <IronCan key={i} rm={rm} p={[cx, 0.88, 0]} sc={0.95} cleanLid />
            ))}
          </group>
        )}

        {phase === 'spread' && (
          <group>
            <M m={rm.crankSign} g={plane} p={[0, 0.50, 0.40]} s={[1.05, 0.42, 1]} sh={false} />
            {/* Left: 1870 Wheel Cutter */}
            <group position={[-0.38, 0.88, 0]}>
              <IronCan rm={rm} p={[0, 0, 0]} sc={0.9} cleanLid />
              <M m={rm.steelBlade} g={cyl} p={[0.08, 0.28, 0]} s={[0.07, 0.02, 0.07]} r={[0, 0, Math.PI / 2]} />
            </group>
            {/* Right: 1925 Double-Serrated Crank Opener turning smoothly */}
            <group position={[0.35, 0.88, 0]}>
              <IronCan rm={rm} p={[0, 0, 0]} sc={0.95} cleanLid />
              <M m={rm.brass} p={[0.12, 0.28, 0]} s={[0.12, 0.06, 0.06]} />
              <group position={[0.18, 0.30, 0.04]} rotation={[0, 0, crankSpin]}>
                <M m={rm.oakDark} p={[0.08, 0, 0]} s={[0.16, 0.03, 0.03]} />
              </group>
            </group>
          </group>
        )}

        {phase === 'end' && (
          <group>
            <M m={rm.endSign} g={plane} p={[0, 0.50, 0.40]} s={[1.05, 0.42, 1]} sh={false} />
            <IronCan rm={rm} p={[-0.38, 0.88, 0]} sc={0.95} jagged />
            <group position={[0.38, 0.88, 0]}>
              <IronCan rm={rm} p={[0, 0, 0]} sc={0.95} cleanLid />
              <group position={[0.16, 0.28, 0.04]} rotation={[0, 0, crankSpin]}>
                <M m={rm.brass} p={[0.08, 0, 0]} s={[0.16, 0.035, 0.035]} />
              </group>
            </group>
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
  const inCamp = ['hook', 'problem', 'idea'].includes(sh.name);
  const inForge = ['build1', 'turn'].includes(sh.name);
  const inDeli = ['mock', 'worse', 'deal', 'spread', 'end'].includes(sh.name);
  return (
    <>
      {inCamp && <NapoleonicCamp rm={rm} f={f} lf={sh.lf} phase={sh.name} isGolden={tod === 'golden'} />}
      {inForge && <BlacksmithForge rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inDeli && <CornerBrickDeli rm={rm} f={f} phase={sh.name} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
