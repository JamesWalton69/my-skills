// Set, props & textures for 09_sadow v2 (Manhattan Terrazzo Concourse -> Aruba Jet Tarmac -> Brooklyn Maker Loft).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, cl, ease, W, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '09_sadow/voice.wav',
  bed: '09_sadow/bed.wav',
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

// Warm speckled 1970 Manhattan terrazzo floor (zero checkerboard, zero wood planks)
function paintTerrazzo() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#c5bca6';
  g.fillRect(0, 0, 256, 256);
  const cols = ['#8f5133', '#4e5964', '#e0d6be', '#6b4d37'];
  for (let i = 0; i < 240; i++) {
    g.fillStyle = cols[i % cols.length];
    g.fillRect(hash(i * 2.3) * 252, hash(i * 4.7) * 252, 4 + hash(i) * 5, 4 + hash(i + 2) * 5);
  }
  g.strokeStyle = '#9f9680';
  g.lineWidth = 3;
  g.strokeRect(0, 0, 256, 256);
  const t = tex(c, true);
  t.repeat.set(6, 7);
  return t;
}

// 1970 burnt-orange & walnut-slat modernist department store paneling
function paintModWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#b65429';
  g.fillRect(0, 0, 256, 152);
  g.fillStyle = '#923d1b';
  for (let x = 0; x < 256; x += 24) g.fillRect(x, 0, 4, 152);
  g.fillStyle = '#4e2f1d';
  g.fillRect(0, 152, 256, 104);
  g.fillStyle = '#c7973c';
  g.fillRect(0, 148, 256, 6);
  const t = tex(c, true);
  t.repeat.set(5, 1);
  return t;
}

// Raw industrial concrete wall & loft floor for Brooklyn workshop
function paintConcrete() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#5a636f';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#3b424c';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 252, 124);
  g.strokeRect(2, 128, 252, 124);
  for (let i = 0; i < 120; i++) {
    g.fillStyle = i % 2 === 0 ? '#4a525d' : '#6b7582';
    g.fillRect(hash(i * 3.1) * 252, hash(i * 7.1) * 252, 4, 4);
  }
  const t = tex(c, true);
  t.repeat.set(3, 3);
  return t;
}

// Sun-bleached airport concrete tarmac with bold yellow hazard centerline
function paintTarmac() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#626b75';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#48505a';
  g.lineWidth = 3;
  g.strokeRect(0, 0, 256, 128);
  g.strokeRect(0, 128, 256, 128);
  g.fillStyle = '#ebba2c';
  g.fillRect(120, 0, 16, 256);
  const t = tex(c, true);
  t.repeat.set(6, 6);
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
  terrazzo: THREE.MeshToonMaterial;
  modWall: THREE.MeshToonMaterial;
  concreteWall: THREE.MeshToonMaterial;
  steelLoft: THREE.MeshToonMaterial;
  tarmacFloor: THREE.MeshToonMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  walnut: THREE.MeshToonMaterial;
  leatherDark: THREE.MeshToonMaterial;
  leatherTan: THREE.MeshToonMaterial;
  luggageRed: THREE.MeshToonMaterial;
  blackVinyl: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  chrome: THREE.MeshToonMaterial;
  hazardYellow: THREE.MeshToonMaterial;
  cargoWood: THREE.MeshToonMaterial;
  jetWhite: THREE.MeshToonMaterial;
  jetOrange: THREE.MeshToonMaterial;
  turquoise: THREE.MeshToonMaterial;
  palmGreen: THREE.MeshToonMaterial;
  macysRed: THREE.MeshToonMaterial;
  hookPlaque: THREE.MeshToonMaterial;
  concourseBanner: THREE.MeshToonMaterial;
  arubaBanner: THREE.MeshToonMaterial;
  cargoLabel: THREE.MeshToonMaterial;
  glidesSign: THREE.MeshToonMaterial;
  patentPlaque: THREE.MeshToonMaterial;
  rollaboardSign: THREE.MeshToonMaterial;
  airportBanner: THREE.MeshToonMaterial;
  endSign: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      terrazzo: toon({map: paintTerrazzo(), gradientMap: r}),
      modWall: toon({map: paintModWall(), gradientMap: r}),
      concreteWall: new THREE.MeshToonMaterial({map: paintConcrete(), gradientMap: r}),
      steelLoft: new THREE.MeshToonMaterial({color: '#252a33', gradientMap: r}),
      tarmacFloor: toon({map: paintTarmac(), gradientMap: r}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      walnut: toon({map: drawWood('#52321e', {planks: 3, seed: 8}), gradientMap: r}),
      leatherDark: new THREE.MeshToonMaterial({color: '#5b341c', gradientMap: r}),
      leatherTan: new THREE.MeshToonMaterial({color: '#b87b3e', gradientMap: r}),
      luggageRed: toon({color: '#8f2726', gradientMap: r}),
      blackVinyl: new THREE.MeshToonMaterial({color: '#1f232b', gradientMap: r}),
      brass: new THREE.MeshToonMaterial({color: '#b08628', gradientMap: r}),
      chrome: new THREE.MeshToonMaterial({color: '#a8b2be', gradientMap: r}),
      hazardYellow: toon({color: '#ebb622', gradientMap: r}),
      cargoWood: toon({map: drawWood('#b08a56', {planks: 4, seed: 3}), gradientMap: r}),
      jetWhite: toon({color: '#ecf1f6', gradientMap: r}),
      jetOrange: toon({color: '#dd5c26', gradientMap: r}),
      turquoise: toon({color: '#2d8a8e', gradientMap: r}),
      palmGreen: toon({color: '#2d683b', gradientMap: r}),
      macysRed: toon({color: '#9e1c24', gradientMap: r}),
      hookPlaque: toon({map: drawPlaque([['FURNITURE CASTERS', 1.2, '#fbf3e0'], ['BOLTED UNDER LEATHER', 0.82, '#f6e7b4']], {w: 512, h: 256, bg: '#3e2718', border: INK}), gradientMap: r}),
      concourseBanner: toon({map: drawPlaque([['NEW YORK · 1970', 1.24, '#fbf3e0'], ['TERMINAL & SHOWROOMS', 0.82, '#f6d8a6']], {w: 768, h: 256, bg: '#5e2c18', border: INK}), gradientMap: r}),
      arubaBanner: toon({map: drawPlaque([['ARUBA INTL · 1970', 1.22, '#fbf3e0'], ['JET APRON & AIR CARGO', 0.82, '#c8ecff']], {w: 768, h: 256, bg: '#1e5e63', border: INK}), gradientMap: r}),
      cargoLabel: toon({map: drawPlaque([['AIR CARGO · ROLLS', 1.18, '#201810'], ['4 STEEL WHEELS', 0.88, '#382918']], {w: 512, h: 256, bg: '#ebb622', border: INK}), gradientMap: r}),
      glidesSign: toon({map: drawPlaque([['THE LUGGAGE THAT GLIDES', 1.05, '#fbf3e0'], ['MACYS HERALD SQ · 1970', 0.82, '#ffe0a6']], {w: 768, h: 256, bg: '#8a1c22', border: INK}), gradientMap: r}),
      patentPlaque: toon({map: drawPlaque([['PATENT #3,653,474', 1.22, '#fbf3e0'], ['APRIL 4, 1972 · SADOW', 0.82, '#f6e7b4']], {w: 512, h: 256, bg: '#1d4230', border: INK}), gradientMap: r}),
      rollaboardSign: toon({map: drawPlaque([['ROLLABOARD · 1987', 1.22, '#fbf3e0'], ['2 WHEELS + PULL HANDLE', 0.80, '#c8ecff']], {w: 512, h: 256, bg: '#1f2d42', border: INK}), gradientMap: r}),
      airportBanner: toon({map: drawPlaque([['EVERY AIRPORT TODAY', 1.22, '#fbf3e0'], ['DEPARTURES · ROLLING BAGS', 0.80, '#f6e7b4']], {w: 768, h: 256, bg: '#1e3552', border: INK}), gradientMap: r}),
      endSign: toon({map: drawPlaque([['1970 -> TODAY', 1.26, '#fbf3e0'], ['FOUR CASTERS TO EVERY GATE', 0.78, '#f6e7b4']], {w: 512, h: 256, bg: '#482918', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Detailed stitched suitcase with optional 4 visible shiny brass caster wheels
const CasteredSuitcase: React.FC<{
  rm: RMats;
  p?: V3;
  r?: V3;
  col?: THREE.Material;
  upsideDown?: boolean;
  hasCasters?: boolean;
  hasLeash?: boolean;
}> = ({rm, p = [0, 0, 0], r = [0, 0, 0], col, upsideDown = false, hasCasters = true, hasLeash = false}) => {
  const mat = col ?? rm.leatherDark;
  const wy = upsideDown ? 0.25 : 0.035;
  const bodyY = upsideDown ? 0.12 : 0.17;
  return (
    <group position={p} rotation={r}>
      {/* Suitcase body + brass corner brackets */}
      <M m={mat} p={[0, bodyY, 0]} s={[0.48, 0.20, 0.34]} />
      <M m={rm.leatherTan} p={[0, bodyY, 0]} s={[0.50, 0.04, 0.36]} />
      <M m={rm.brass} p={[-0.22, bodyY, 0.16]} s={[0.05, 0.21, 0.04]} />
      <M m={rm.brass} p={[0.22, bodyY, 0.16]} s={[0.05, 0.21, 0.04]} />
      {/* Grip handle */}
      {!upsideDown && <M m={rm.leatherTan} p={[0, bodyY + 0.12, 0]} s={[0.16, 0.04, 0.04]} />}
      {/* 4 Brass Swivel Furniture Casters */}
      {hasCasters && (
        [[-0.18, -0.12], [0.18, -0.12], [-0.18, 0.12], [0.18, 0.12]].map(([wx, wz], i) => (
          <group key={i} position={[wx, wy, wz]}>
            <M m={rm.brass} g={cyl} p={[0, 0, 0]} s={[0.025, 0.03, 0.025]} />
            <M m={rm.chrome} g={cyl} p={[0, upsideDown ? 0.03 : -0.02, 0]} s={[0.03, 0.022, 0.03]} r={[Math.PI / 2, 0, 0]} />
          </group>
        ))
      )}
      {/* Optional braided pull leash strapped to front */}
      {hasLeash && (
        <M m={rm.leatherTan} p={[-0.28, bodyY + 0.05, 0.10]} s={[0.36, 0.02, 0.02]} r={[0, 0.2, 0.45]} />
      )}
    </group>
  );
};

// Zone A: 1970 Manhattan Terrazzo Concourse & Macy's Flagship (x=-21..-9, z=-5.5..12.0)
const ManhattanConcourse: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const kTip = W('worse', 'tipped');
  const whipT = phase === 'worse' ? ease(cl((lf - (kTip - 18)) / 24)) : 0;
  const tipAngle = phase === 'worse' ? ease(cl((lf - kTip) / 14)) * (Math.PI / 2) : 0;
  const tipX = -15.35 + whipT * 0.65;

  const kClear = W('deal', 'cleared');
  const clearFrac = phase === 'deal' ? ease(cl((lf - kClear) / 22)) : 0;
  const patPop = phase === 'deal' ? ease(cl((lf - (kClear + 8)) / 14)) : 0;

  return (
    <group>
      <M m={rm.terrazzo} g={plane} p={[-15.0, 0, 3.2]} s={[12.5, 18.0, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.modWall} p={[-15.0, 1.95, -5.35]} s={[12.5, 3.9, 0.2]} sh={false} />
      <M m={rm.modWall} p={[-21.1, 1.95, 3.2]} s={[0.2, 3.9, 18.0]} sh={false} />
      <M m={rm.modWall} p={[-8.9, 1.95, 3.2]} s={[0.2, 3.9, 18.0]} sh={false} />
      <M m={rm.walnut} p={[-15.0, 3.9, 3.2]} s={[12.5, 0.2, 18.0]} />

      {/* Mid-century brass decorative columns */}
      {[-19.2, -10.8].map((cx, i) => (
        <M key={i} m={rm.brass} g={cyl} p={[cx, 1.95, -4.9]} s={[0.14, 3.9, 0.14]} />
      ))}
      <M
        m={phase === 'turn' || phase === 'deal' ? rm.glidesSign : rm.concourseBanner}
        g={plane}
        p={[-15.0, 2.85, -5.2]}
        s={[3.4, 0.95, 1]}
        sh={false}
      />

      {/* HOOK: Upside-down walnut inspection table showing 4 bright brass wardrobe wheels */}
      {phase === 'hook' && (
        <group position={[-15.0, 0, -1.35]}>
          <M m={rm.walnut} p={[0, 0.36, 0]} s={[1.1, 0.72, 0.78]} />
          <M m={rm.hookPlaque} g={plane} p={[0, 0.56, 0.40]} s={[0.72, 0.30, 1]} sh={false} />
          <CasteredSuitcase rm={rm} p={[0, 0.72, 0]} r={[0, 0.18, 0]} upsideDown hasCasters />
          {/* Chrome screwdriver beside bag */}
          <M m={rm.chrome} p={[0.35, 0.74, 0.08]} s={[0.18, 0.025, 0.025]} r={[0, -0.4, 0]} />
        </group>
      )}

      {/* PROBLEM: Heavy brick-weight unwheeled leather bags sitting beside strained travelers */}
      {phase === 'problem' && (
        <group>
          <M m={rm.walnut} p={[-15.0, 0.38, -2.8]} s={[5.2, 0.76, 0.45]} />
          <CasteredSuitcase rm={rm} p={[-16.1, 0, 0.8]} r={[0, 0.2, 0]} col={rm.luggageRed} hasCasters={false} />
          <CasteredSuitcase rm={rm} p={[-14.8, 0, 0.75]} r={[0, -0.1, 0]} col={rm.leatherDark} hasCasters={false} />
          <CasteredSuitcase rm={rm} p={[-13.5, 0, 0.8]} r={[0, -0.25, 0]} col={rm.leatherTan} hasCasters={false} />
        </group>
      )}

      {/* MOCK: Flat wheeled suitcase on showroom floor between Bernard & scoffing buyers */}
      {phase === 'mock' && (
        <group position={[-15.0, 0, 0.75]}>
          <CasteredSuitcase rm={rm} p={[0, 0, 0]} r={[0, 0.25, 0]} hasCasters hasLeash />
        </group>
      )}

      {/* WORSE: Yellow floor corner bollard where rushing 4-wheel suitcase tips 90 degrees onto side */}
      {phase === 'worse' && (
        <group>
          <M m={rm.hazardYellow} g={cyl} p={[-14.25, 0.42, 0.85]} s={[0.12, 0.84, 0.12]} />
          <M m={rm.blackVinyl} g={cyl} p={[-14.25, 0.65, 0.85]} s={[0.125, 0.14, 0.125]} />
          <CasteredSuitcase
            rm={rm}
            p={[tipX, 0.04 + (tipAngle > 0 ? 0.12 : 0), 0.8]}
            r={[tipAngle, 0.2 + whipT * 0.6, 0]}
            hasCasters
            hasLeash
          />
        </group>
      )}

      {/* TURN & DEAL: Macy's Burnt-Orange Stepped Display Rack ("THE LUGGAGE THAT GLIDES") */}
      {(phase === 'turn' || phase === 'deal') && (
        <group position={[-15.0, 0, -1.35]}>
          <M m={rm.walnut} p={[0, 0.45, 0]} s={[2.0, 0.90, 0.78]} />
          <M m={rm.glidesSign} g={plane} p={[0, 0.56, 0.40]} s={[1.45, 0.50, 1]} sh={false} />
          {/* 3 showcase castered suitcases clearing smoothly on 'cleared' */}
          {[-0.58, 0.0, 0.58].map((sx, i) => {
            const lift = phase === 'deal' ? Math.max(0, clearFrac - i * 0.25) : 0;
            if (lift > 0.72) return null;
            return (
              <CasteredSuitcase
                key={i}
                rm={rm}
                p={[sx, 0.90 + lift * 0.85, lift * 0.4]}
                col={i === 1 ? rm.luggageRed : rm.leatherDark}
                hasCasters
              />
            );
          })}
          {phase === 'deal' && patPop > 0.05 && (
            <group position={[0, 1.30 + patPop * 0.12, 0.05]}>
              <M m={rm.blackVinyl} p={[0, 0, -0.02]} s={[0.78, 0.40, 0.03]} />
              <M m={rm.patentPlaque} g={plane} p={[0, 0, 0.0]} s={[0.74, 0.36, 1]} sh={false} />
            </group>
          )}
        </group>
      )}
    </group>
  );
};

// Zone B: Brooklyn Concrete Trunk Maker Loft (x=10..16, INTERIOR)
const BrooklynMakerLoft: React.FC<{rm: RMats; lf: number}> = ({rm, lf}) => {
  const kLeash = W('build1', 'leash.');
  const leashDrop = ease(cl((lf - (kLeash - 14)) / 16));
  return (
    <group>
      <M m={rm.concreteWall} g={plane} p={[13.0, 0, 0.4]} s={[6.4, 11.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.concreteWall} p={[13.0, 1.8, -5.15]} s={[6.4, 3.6, 0.2]} sh={false} />
      <M m={rm.concreteWall} p={[9.95, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.concreteWall} p={[16.0, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.steelLoft} p={[13.0, 3.6, 0.4]} s={[6.4, 0.2, 11.6]} />
      {/* Steel riveted I-beam columns */}
      {[10.8, 15.2].map((ix, i) => (
        <M key={i} m={rm.steelLoft} p={[ix, 1.8, -4.9]} s={[0.22, 3.6, 0.22]} />
      ))}
      {/* Cast-iron Workbench at [12.0, 0, -1.0] (dark bare MeshToonMaterial) */}
      <group position={[12.0, 0, -1.0]}>
        <M m={rm.steelLoft} p={[0, 0.44, 0]} s={[2.1, 0.88, 0.85]} />
        {/* Old carved oak wardrobe trunk missing wheels on left */}
        <M m={rm.leatherDark} p={[-0.62, 1.05, -0.05]} s={[0.42, 0.34, 0.32]} />
        <M m={rm.brass} p={[-0.62, 1.05, 0.12]} s={[0.44, 0.04, 0.03]} />
        {/* Upside-down brown suitcase receiving 4 shiny brass swivel wheels + wrench + pull leash */}
        <CasteredSuitcase rm={rm} p={[0.20, 0.88, 0.02]} r={[0, -0.18, 0]} upsideDown hasCasters />
        <M m={rm.chrome} p={[0.65, 0.90, 0.12]} s={[0.20, 0.03, 0.04]} r={[0, 0.35, 0]} />
        {leashDrop > 0.05 && (
          <M m={rm.leatherTan} p={[-0.08, 0.94, 0.25]} s={[0.50 * leashDrop, 0.025, 0.025]} r={[0, 0.25, 0]} />
        )}
      </group>
    </group>
  );
};

// Zone C: 1970 Sunny Aruba Island Airport Tarmac & Jet Apron (`idea`, `spread`, `end`)
const ArubaTarmacApron: React.FC<{rm: RMats; f: number; lf: number; phase: string; isGolden: boolean}> = ({
  rm, f, lf, phase, isGolden,
}) => {
  const kSpot = W('idea', 'gliding');
  const cx = phase === 'idea' ? -0.15 + ease(cl((lf - (kSpot - 20)) / 50)) * 1.6 : 0;

  const kUp = W('spread', 'upright');
  const kHandle = W('spread', 'Rollaboard.');
  const standT = phase === 'spread' ? ease(cl((lf - kUp) / 18)) : 1;
  const handleLen = phase === 'spread' ? ease(cl((lf - (kHandle - 18)) / 18)) * 0.42 : 0.42;

  return (
    <group>
      <mesh geometry={new THREE.CylinderGeometry(160, 160, 130, 36, 1, true)} material={isGolden ? rm.skyGold : rm.skyDay} position={[0, 50, 19]} />
      <mesh geometry={new THREE.CircleGeometry(160, 28)} material={rm.skyDay} rotation={[Math.PI / 2, 0, 0]} position={[0, 115, 19]} />
      <M m={rm.tarmacFloor} g={plane} p={[0, 0, 19]} s={[70, 50, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />

      {/* Seamless Terminal Building & Control Tower along z=12.6 (zero wall gap!) */}
      <group position={[0, 0, 12.6]}>
        <M m={rm.jetWhite} p={[0, 2.5, 0]} s={[12.5, 5.0, 1.4]} />
        <M m={rm.turquoise} p={[0, 5.1, 0]} s={[12.9, 0.45, 1.6]} />
        <M m={rm.turquoise} p={[3.4, 3.8, 0.15]} s={[2.2, 7.6, 1.5]} />
        <M m={rm.jetOrange} p={[3.4, 6.6, 0.15]} s={[2.6, 0.9, 1.8]} />
        {/* Panoramic cyan terminal glass ribbon along front facade */}
        <M m={rm.turquoise} p={[-1.4, 2.0, 0.73]} s={[6.2, 1.25, 0.06]} />
        {/* Parked 1970 Jet Fuselage & Vertical Stabilizer Fin */}
        <M m={rm.jetWhite} g={cyl} p={[-4.5, 2.2, 1.2]} s={[0.85, 4.5, 0.85]} r={[0, 0, Math.PI / 2]} />
        <M m={rm.jetOrange} p={[-5.9, 3.6, 1.2]} s={[0.18, 2.2, 1.2]} r={[0, 0, -0.28]} />
        <M
          m={phase === 'idea' ? rm.arubaBanner : rm.airportBanner}
          g={plane}
          p={[phase === 'idea' ? -0.2 : 0.65, 3.65, 0.76]}
          s={[4.2, 1.1, 1]}
          sh={false}
        />
        {/* Stylized tropical palm silhouettes in Aruba only */}
        {phase === 'idea' && [5.0, -5.6].map((px, i) => (
          <group key={i} position={[px, 0, 1.0]}>
            <M m={rm.walnut} g={cyl} p={[0, 2.2, 0]} s={[0.14, 4.4, 0.14]} />
            <M m={rm.palmGreen} p={[0, 4.4, 0]} s={[1.8, 0.35, 1.4]} />
          </group>
        ))}
      </group>

      {/* IDEA: Rolling tall Air Cargo Crate gliding across yellow tarmac bar */}
      {phase === 'idea' && (
        <group position={[cx + 0.45, 0, 19.65]}>
          {/* Steel rolling dolly platform */}
          <M m={rm.chrome} p={[0, 0.14, 0]} s={[0.92, 0.08, 0.68]} />
          {[[-0.36, -0.24], [0.36, -0.24], [-0.36, 0.24], [0.36, 0.24]].map(([wx, wz], i) => (
            <M key={i} m={rm.blackVinyl} g={cyl} p={[wx, 0.07, wz]} s={[0.07, 0.05, 0.07]} r={[Math.PI / 2, 0, 0]} />
          ))}
          <M m={rm.cargoWood} p={[0, 0.52, 0]} s={[0.82, 0.68, 0.58]} />
          <M m={rm.cargoLabel} g={plane} p={[0, 0.52, 0.30]} s={[0.66, 0.34, 1]} sh={false} />
        </group>
      )}

      {/* SPREAD: 1987 Pilot Robert Plath upright two-wheel Rollaboard demonstration */}
      {phase === 'spread' && (
        <group position={[0, 0, 17.9]}>
          <M m={rm.steelLoft} p={[0, 0.36, 0]} s={[1.4, 0.72, 0.8]} />
          <M m={rm.rollaboardSign} g={plane} p={[0, 0.54, 0.415]} s={[0.98, 0.34, 1]} sh={false} />
          {/* Suitcase rotates from flat (0) up to vertical upright (pi/2) with telescoping chrome handle */}
          <group position={[0, 0.74 + standT * 0.22, 0]} rotation={[0, 0, standT * (Math.PI / 2)]}>
            <M m={rm.blackVinyl} p={[0, 0.12, 0]} s={[0.52, 0.22, 0.34]} />
            <M m={rm.chrome} p={[0.26, 0.12, 0]} s={[0.06, 0.16, 0.28]} />
            {/* Telescoping pull handle extends smoothly along X axis (upward once upright!) */}
            <M m={rm.chrome} p={[0.28 + handleLen * 0.5, 0.12, -0.09]} s={[handleLen, 0.025, 0.025]} />
            <M m={rm.chrome} p={[0.28 + handleLen * 0.5, 0.12, 0.09]} s={[handleLen, 0.025, 0.025]} />
            <M m={rm.hazardYellow} p={[0.28 + handleLen, 0.12, 0]} s={[0.04, 0.04, 0.22]} />
          </group>
        </group>
      )}

      {/* END: Side-by-side Evolution Diptych gliding effortlessly */}
      {phase === 'end' && (
        <group position={[0, 0, 17.9]}>
          <M m={rm.steelLoft} p={[0, 0.38, 0]} s={[1.55, 0.76, 0.78]} />
          <M m={rm.endSign} g={plane} p={[0, 0.48, 0.40]} s={[1.08, 0.42, 1]} sh={false} />
          {/* Left: 1970 4-caster flat suitcase gently gliding */}
          <CasteredSuitcase
            rm={rm}
            p={[-0.42 + Math.sin(f * 0.1) * 0.06, 0.76, 0]}
            hasCasters
            hasLeash
          />
          {/* Right: 1987 Upright Rollaboard gliding effortlessly */}
          <group position={[0.42 + Math.cos(f * 0.1) * 0.06, 0.76, 0]}>
            <M m={rm.blackVinyl} p={[0, 0.28, 0]} s={[0.30, 0.48, 0.24]} />
            <M m={rm.chrome} p={[0, 0.66, 0]} s={[0.18, 0.30, 0.03]} />
            <M m={rm.hazardYellow} p={[0, 0.82, 0]} s={[0.22, 0.04, 0.05]} />
            <M m={rm.chrome} g={cyl} p={[-0.12, 0.03, 0.1]} s={[0.04, 0.03, 0.04]} r={[0, 0, Math.PI / 2]} />
            <M m={rm.chrome} g={cyl} p={[0.12, 0.03, 0.1]} s={[0.04, 0.03, 0.04]} r={[0, 0, Math.PI / 2]} />
          </group>
        </group>
      )}
    </group>
  );
};

type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const sh = shotAt(f);
  const {rm} = d;
  const inConcourse = ['hook', 'problem', 'mock', 'worse', 'turn', 'deal'].includes(sh.name);
  const inLoft = sh.name === 'build1';
  const inTarmac = ['idea', 'spread', 'end'].includes(sh.name);
  return (
    <>
      {inConcourse && <ManhattanConcourse rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inLoft && <BrooklynMakerLoft rm={rm} lf={sh.lf} />}
      {inTarmac && <ArubaTarmacApron rm={rm} f={f} lf={sh.lf} phase={sh.name} isGolden={tod === 'golden'} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
