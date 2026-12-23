// Set, props & textures for 14_canary_box (Underground Coal Mine -> Haldane's 1896 Oxford Lab -> 1986 Pithead Tribute).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawPlaque, drawWood, drawBrick} from '../../engine/look/draw';
import {shotAt, cl, ease, pop, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '14_canary_box/voice.wav',
  bed: '14_canary_box/bed.wav',
};

const INK = '#241726';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const sph = new THREE.SphereGeometry(1, 16, 12);
const torus = new THREE.TorusGeometry(1, 0.14, 10, 24);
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
  const x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
};

// Rough dark coal-mine rock wall & slate floor textures
function paintCoalWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#404654';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = i % 3 === 0 ? '#2f3440' : i % 3 === 1 ? '#4b5263' : '#586073';
    g.fillRect(hash(i * 3.1) * 240, hash(i * 5.7) * 240, 18 + hash(i * 7) * 24, 12 + hash(i * 9) * 18);
  }
  const t = tex(c, true);
  t.repeat.set(4, 2);
  return t;
}

function paintMineFloor() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#524b42';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    g.fillStyle = i % 2 === 0 ? '#433d36' : '#61584d';
    g.fillRect(hash(i * 2.3) * 256, hash(i * 6.1) * 256, 6, 4);
  }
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
  coalWall: THREE.MeshToonMaterial;
  mineFloor: THREE.MeshToonMaterial;
  oakTimber: THREE.MeshToonMaterial;
  mahogany: THREE.MeshToonMaterial;
  plasterWall: THREE.MeshToonMaterial;
  tileFloor: THREE.MeshToonMaterial;
  brickRed: THREE.MeshToonMaterial;
  asphalt: THREE.MeshToonMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  brass: THREE.MeshToonMaterial;
  castIron: THREE.MeshToonMaterial;
  copper: THREE.MeshToonMaterial;
  canaryYellow: THREE.MeshToonMaterial;
  beakOrange: THREE.MeshToonMaterial;
  glassPane: THREE.MeshBasicMaterial;
  oxyGlow: THREE.MeshBasicMaterial;
  lanternGlow: THREE.MeshBasicMaterial;
  coMist: THREE.MeshBasicMaterial;
  sensorTeal: THREE.MeshToonMaterial;
  mineBanner: THREE.MeshToonMaterial;
  labPlaque: THREE.MeshToonMaterial;
  tankPlaque: THREE.MeshToonMaterial;
  retirePlaque: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      coalWall: toon({map: paintCoalWall(), gradientMap: r}),
      mineFloor: toon({map: paintMineFloor(), gradientMap: r}),
      oakTimber: toon({map: drawWood('#5e3f24', {planks: 3, seed: 4}), gradientMap: r}),
      mahogany: toon({color: '#4e2c1c', gradientMap: r}),
      plasterWall: toon({color: '#cfc5af', gradientMap: r}),
      tileFloor: toon({map: drawWood('#8a6845', {planks: 4, seed: 9}), gradientMap: r}),
      brickRed: toon({map: drawBrick('#84382a', '#cdb89b'), gradientMap: r}),
      asphalt: toon({color: '#343944', gradientMap: r}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      brass: new THREE.MeshToonMaterial({color: '#d4a63a', gradientMap: r}),
      castIron: new THREE.MeshToonMaterial({color: '#282d36', gradientMap: r}),
      copper: new THREE.MeshToonMaterial({color: '#bd6534', gradientMap: r}),
      canaryYellow: new THREE.MeshToonMaterial({color: '#ffd62a', gradientMap: r}),
      beakOrange: new THREE.MeshToonMaterial({color: '#eb7d23', gradientMap: r}),
      glassPane: new THREE.MeshBasicMaterial({color: '#cceeff', transparent: true, opacity: 0.34, depthWrite: false}),
      oxyGlow: new THREE.MeshBasicMaterial({color: '#9ef0ff', transparent: true, opacity: 0.65, depthWrite: false}),
      lanternGlow: new THREE.MeshBasicMaterial({color: '#ffbe4a'}),
      coMist: new THREE.MeshBasicMaterial({color: '#6ec478', transparent: true, opacity: 0.36, depthWrite: false}),
      sensorTeal: new THREE.MeshToonMaterial({color: '#2c8c9e', gradientMap: r}),
      mineBanner: toon({map: drawPlaque([['BRITISH PIT #4 · 1896', 1.22, '#fbf3e0'], ['CARBON MONOXIDE ZONE', 0.84, '#f6d8a6']], {w: 768, h: 256, bg: '#262933', border: INK}), gradientMap: r}),
      labPlaque: toon({map: drawPlaque([['JOHN HALDANE · 1896', 1.22, '#fbf3e0'], ['CANARY RESUSCITATOR', 0.86, '#f6e7b4']], {w: 640, h: 256, bg: '#1d3c2b', border: INK}), gradientMap: r}),
      tankPlaque: toon({map: drawPlaque([['PURE MEDICAL OXYGEN', 1.2, '#fbf3e0'], ['15-SECOND REVIVAL VALVE', 0.82, '#9ef0ff']], {w: 640, h: 256, bg: '#23364a', border: INK}), gradientMap: r}),
      retirePlaque: toon({map: drawPlaque([['FINAL PIT CANARY · 1986', 1.18, '#fbf3e0'], ['OVER 70 YEARS OF LIVES SAVED', 0.78, '#ffe07d']], {w: 768, h: 256, bg: '#6e281d', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Animated Brass & Crystal-Glass Haldane Canary Resuscitator Box (`p` sits on table/pedestal top y=0)
const CanaryBox: React.FC<{rm: RMats; p: V3; lf: number; len: number; phase: string}> = ({rm, p, lf, len, phase}) => {
  const prog = cl(lf / Math.max(1, len));
  // Tilt sideways when dizzy/poisoned; snap back upright in revive/escape/kicker
  const tilt =
    phase === 'danger' ? ease(prog) * 0.35 :
    phase === 'science' ? 0.35 + ease(prog) * 0.32 :
    phase === 'valve' ? 0.65 * (1 - prog * 0.2) :
    phase === 'revive' ? 0.52 * (1 - pop(prog)) : 0;
  // Front glass sliding hatch: open in early phases, slams down in valve, sealed in revive
  const hatchY =
    phase === 'valve' ? 0.36 * (1 - ease(prog)) :
    phase === 'revive' || phase === 'design' || phase === 'tank' ? 0.0 : 0.34;
  // Brass top valve twist + pure oxygen shimmer in revive/tank
  const valveRot = phase === 'revive' ? ease(prog) * Math.PI * 0.75 : 0;
  const oxyActive = phase === 'revive';
  const toxic = phase === 'danger' || phase === 'science';

  return (
    <group position={p}>
      {/* Oak frame base, back wall & side corner brass rails */}
      <M m={rm.oakTimber} p={[0, 0.03, 0]} s={[0.56, 0.06, 0.44]} />
      <M m={rm.oakTimber} p={[0, 0.25, -0.20]} s={[0.54, 0.44, 0.04]} />
      <M m={rm.oakTimber} p={[0, 0.47, 0]} s={[0.56, 0.05, 0.44]} />
      {[[-0.25, -0.19], [0.25, -0.19], [-0.25, 0.19], [0.25, 0.19]].map(([rx, rz], i) => (
        <M key={i} m={rm.brass} g={cyl} p={[rx, 0.25, rz]} s={[0.022, 0.44, 0.022]} />
      ))}
      {/* Brass bars along side apertures */}
      {[-0.08, 0.0, 0.08].map((sz, i) => (
        <React.Fragment key={i}>
          <M m={rm.brass} g={cyl} p={[-0.25, 0.25, sz]} s={[0.009, 0.40, 0.009]} />
          <M m={rm.brass} g={cyl} p={[0.25, 0.25, sz]} s={[0.009, 0.40, 0.009]} />
        </React.Fragment>
      ))}
      {/* Wooden perch rod + Cute Yellow Canary animated by tilt & wing hop */}
      <M m={rm.oakTimber} g={cyl} p={[0, 0.16, 0]} s={[0.016, 0.44, 0.016]} r={[0, 0, Math.PI / 2]} />
      <group position={[0, 0.18 + (phase === 'revive' ? Math.sin(prog * Math.PI) * 0.04 : 0), 0.01]} rotation={[0, 0, tilt]}>
        <M m={rm.canaryYellow} g={sph} p={[0, 0.06, 0]} s={[0.075, 0.058, 0.062]} />
        <M m={rm.canaryYellow} g={sph} p={[0.055, 0.11, 0]} s={[0.045, 0.045, 0.045]} />
        <M m={rm.beakOrange} p={[0.105, 0.11, 0]} s={[0.036, 0.016, 0.018]} />
        <M m={rm.canaryYellow} p={[-0.095, 0.055, 0]} s={[0.07, 0.018, 0.036]} r={[0, 0, -0.3]} />
        <M m={rm.canaryYellow} p={[-0.01, 0.065, 0.055]} s={[0.065, 0.04, 0.016]} r={[0.2, 0, Math.sin(lf * 0.3) * 0.12]} />
      </group>
      {/* Top Miniature Compressed-Oxygen Brass Cylinder & Turning T-Valve */}
      <M m={rm.brass} g={cyl} p={[-0.04, 0.56, 0]} s={[0.065, 0.34, 0.065]} r={[0, 0, Math.PI / 2]} />
      <M m={rm.brass} g={cyl} p={[0.16, 0.56, 0]} s={[0.03, 0.09, 0.03]} />
      <M m={rm.brass} p={[0.16, 0.61, 0]} s={[0.11, 0.024, 0.024]} r={[0, valveRot, 0]} />
      <M m={rm.copper} g={cyl} p={[-0.14, 0.52, 0.04]} s={[0.016, 0.12, 0.016]} />
      {/* Sliding Sealed Crystal-Glass Front Door */}
      <group position={[0, 0.25 + hatchY, 0.19]}>
        <M m={rm.glassPane} p={[0, 0, 0]} s={[0.46, 0.38, 0.02]} sh={false} />
        <M m={rm.brass} p={[0, 0.19, 0]} s={[0.48, 0.025, 0.028]} />
      </group>
      {/* Oxygen burst inside cage vs CO haze in mine */}
      {oxyActive && (
        <M m={rm.oxyGlow} g={sph} p={[0, 0.28 + (lf % 12) * 0.008, 0.02]} s={[0.14, 0.12, 0.14]} sh={false} rc={false} />
      )}
      {toxic && (
        <M m={rm.coMist} g={sph} p={[Math.sin(lf * 0.15) * 0.06, 0.26, 0.05]} s={[0.22, 0.16, 0.22]} sh={false} rc={false} />
      )}
    </group>
  );
};

// Zone A: Dark Underground Coal Mine Tunnel (`x=-20.5..-9.5`)
const CoalMineShaft: React.FC<{rm: RMats; lf: number; len: number; phase: string}> = ({rm, lf, len, phase}) => (
  <group>
    <ambientLight intensity={0.45} color="#b8c8e8" />
    <pointLight position={[-15.0, 2.35, -0.3]} intensity={3.2} distance={14} decay={1.2} color="#ffd088" />
    <pointLight position={[-15.8, 1.55, -1.0]} intensity={2.0} distance={8} decay={1.4} color="#ffbe55" />
    <M m={rm.mineFloor} g={plane} p={[-15.0, 0, 3.2]} s={[12.5, 17.5, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={rm.coalWall} p={[-15.0, 1.9, -5.2]} s={[11.2, 3.8, 0.2]} sh={false} />
    <M m={rm.coalWall} p={[-20.5, 1.9, 3.2]} s={[0.2, 3.8, 17.5]} sh={false} />
    <M m={rm.coalWall} p={[-9.5, 1.9, 3.2]} s={[0.2, 3.8, 17.5]} sh={false} />
    <M m={rm.oakTimber} p={[-15.0, 3.85, 3.2]} s={[11.2, 0.22, 17.5]} />
    {/* Pit support timber arches */}
    {[-3.2, 0.4, 3.8].map((tz, i) => (
      <group key={i} position={[-15.0, 0, tz]}>
        <M m={rm.oakTimber} p={[-4.8, 1.85, 0]} s={[0.28, 3.7, 0.28]} />
        <M m={rm.oakTimber} p={[4.8, 1.85, 0]} s={[0.28, 3.7, 0.28]} />
        <M m={rm.oakTimber} p={[0, 3.6, 0]} s={[9.9, 0.28, 0.28]} />
      </group>
    ))}
    <M m={rm.mineBanner} g={plane} p={[-15.0, 2.75, -5.06]} s={[2.6, 0.85, 1]} sh={false} />
    {/* Glowing warm miner's safety lantern hung near seam */}
    <group position={[-15.9, 1.45, -1.3]}>
      <M m={rm.castIron} g={cyl} p={[0, 0.22, 0]} s={[0.09, 0.05, 0.09]} />
      <M m={rm.lanternGlow} g={cyl} p={[0, 0.1, 0]} s={[0.075, 0.18, 0.075]} sh={false} />
      <M m={rm.castIron} g={cyl} p={[0, 0, 0]} s={[0.1, 0.04, 0.1]} />
    </group>
    {/* Heavy Oak Crate Pedestal [-15.0, 0..0.90, -0.9] + Hero Haldane Canary Box */}
    <M m={rm.oakTimber} p={[-15.0, 0.45, -0.9]} s={[0.82, 0.90, 0.68]} />
    <CanaryBox rm={rm} p={[-15.0, 0.90, -0.9]} lf={lf} len={len} phase={phase} />
  </group>
);

// Zone B: John Haldane's 1896 Oxford Laboratory (`x=10..16`)
const OxfordLab: React.FC<{rm: RMats; lf: number; len: number; phase: string}> = ({rm, lf, len, phase}) => (
  <group>
    <M m={rm.tileFloor} g={plane} p={[13.0, 0, 0.6]} s={[6.2, 12.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={rm.plasterWall} p={[13.0, 1.8, -5.15]} s={[6.3, 3.6, 0.2]} sh={false} />
    <M m={rm.plasterWall} p={[9.95, 1.8, 0.6]} s={[0.2, 3.6, 12.2]} sh={false} />
    <M m={rm.plasterWall} p={[16.0, 1.8, 0.6]} s={[0.2, 3.6, 12.2]} sh={false} />
    <M m={rm.oakTimber} p={[13.0, 3.55, 0.6]} s={[6.2, 0.18, 12.2]} />
    {/* Lab mahogany workbench [11.35..12.85, 0..0.88, -1.38..-0.62] */}
    <M m={rm.mahogany} p={[12.1, 0.44, -1.0]} s={[1.48, 0.88, 0.74]} />
    <M m={rm.brass} p={[12.1, 0.885, -1.0]} s={[1.52, 0.03, 0.78]} />
    <M m={rm.labPlaque} g={plane} p={[12.1, 2.38, -4.98]} s={[2.25, 0.88, 1]} sh={false} />
    <M m={rm.tankPlaque} g={plane} p={[12.1, 0.48, -0.615]} s={[1.18, 0.46, 1]} sh={false} />
    <CanaryBox rm={rm} p={[12.1, 0.90, -1.0]} lf={lf} len={len} phase={phase} />
  </group>
);

// Zone C: 1986 Pithead Tribute Plaza (`x=-6..6, z=12..22`)
const PitheadPlaza: React.FC<{rm: RMats; lf: number; len: number; phase: string; isGold: boolean}> = ({rm, lf, len, phase, isGold}) => (
  <group>
    <M m={isGold ? rm.skyGold : rm.skyDay} g={sph} p={[0, 10, 12]} s={[75, 45, 75]} sh={false} rc={false} />
    <M m={rm.asphalt} g={plane} p={[0, 0, 16]} s={[28, 22, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M m={rm.brickRed} p={[0, 3.25, 12.6]} s={[12.8, 6.5, 1.4]} />
    <M m={rm.oakTimber} p={[0, 6.65, 12.6]} s={[13.2, 0.35, 1.7]} />
    <M m={rm.retirePlaque} g={plane} p={[0, 3.9, 13.34]} s={[4.4, 1.45, 1]} sh={false} />
    {/* Contrast Plinth [0, 0..0.88, 18.35]: Digital Gas Detector left vs Haldane Canary Box right */}
    <M m={rm.mahogany} p={[0, 0.44, 18.35]} s={[2.05, 0.88, 1.15]} />
    <M m={rm.retirePlaque} g={plane} p={[0, 0.48, 18.935]} s={[1.55, 0.56, 1]} sh={false} />
    <group position={[-0.48, 0.88, 18.35]}>
      <M m={rm.sensorTeal} p={[0, 0.22, 0]} s={[0.38, 0.44, 0.24]} />
      <M m={rm.oxyGlow} p={[0, 0.27, 0.125]} s={[0.26, 0.18, 0.015]} sh={false} />
      <M m={rm.castIron} g={cyl} p={[0.12, 0.52, 0]} s={[0.018, 0.22, 0.018]} />
    </group>
    <CanaryBox rm={rm} p={[0.42, 0.88, 18.35]} lf={lf} len={len} phase={phase} />
  </group>
);

type P = {d: SetData; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const sh = shotAt(f);
  const {rm} = d;
  const inMine = ['mystery', 'danger', 'science', 'valve', 'revive'].includes(sh.name);
  const inLab = ['twist', 'design', 'tank'].includes(sh.name);
  const inPithead = ['escape', 'contrast', 'retire', 'kicker'].includes(sh.name);
  return (
    <>
      {inMine && <CoalMineShaft rm={rm} lf={sh.lf} len={sh.len} phase={sh.name} />}
      {inLab && <OxfordLab rm={rm} lf={sh.lf} len={sh.len} phase={sh.name} />}
      {inPithead && <PitheadPlaza rm={rm} lf={sh.lf} len={sh.len} phase={sh.name} isGold={tod === 'golden'} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
