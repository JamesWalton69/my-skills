// Set, props & textures for 12_james v2 (Navy Steel Deck -> Beechwood Attic -> Art-Deco Gimbels Rotunda & 1963 TV).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP as ramp, LOOK_SKY, lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {drawPlaque, drawWood} from '../../engine/look/draw';
import {shotAt, cl, ease, W, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '12_james/voice.wav',
  bed: '12_james/bed.wav',
};

const INK = '#241726';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const torus = new THREE.TorusGeometry(1, 0.16, 10, 28);
const cone = new THREE.CylinderGeometry(0.06, 1, 1, 8);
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

// Riveted battleship grey steel diamond deck plating
function paintNavyDeck() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#3a4552';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#252d36';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 252, 252);
  g.fillStyle = '#505e6f';
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) g.fillRect(x, y, 6, 4);
  }
  const t = tex(c, true);
  t.repeat.set(7, 7);
  return t;
}

// Warm honey beechwood attic floorboards & clapboard walls
function paintAtticWood() {
  const t = drawWood('#9e774d', {planks: 6, seed: 37});
  t.repeat.set(4, 4);
  return t;
}

// Cream marble Art-Deco Gimbels rotunda floor with diamond brass inlays
function paintArtDecoMarble() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#d4cbb5';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#a48a4e';
  g.lineWidth = 5;
  g.strokeRect(4, 4, 248, 248);
  g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 128); g.lineTo(128, 256); g.lineTo(0, 128); g.closePath(); g.stroke();
  const t = tex(c, true);
  t.repeat.set(6, 7);
  return t;
}

// Art-Deco deep emerald-teal Gimbels rotunda fluted wall
function paintRotundaWall() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#1b4a44';
  g.fillRect(0, 0, 256, 150);
  g.fillStyle = '#c89e3c';
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 12, 4, 130);
  g.fillStyle = '#5e2124';
  g.fillRect(0, 150, 256, 106);
  g.fillStyle = '#c89e3c';
  g.fillRect(0, 146, 256, 8);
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
  navyDeck: THREE.MeshToonMaterial;
  navySteel: THREE.MeshToonMaterial;
  pipeRed: THREE.MeshToonMaterial;
  atticWood: THREE.MeshToonMaterial;
  cuttingMat: THREE.MeshToonMaterial;
  artDecoFloor: THREE.MeshToonMaterial;
  rotundaWall: THREE.MeshToonMaterial;
  velvetRed: THREE.MeshToonMaterial;
  pineGreen: THREE.MeshToonMaterial;
  skyDay: THREE.MeshBasicMaterial;
  skyGold: THREE.MeshBasicMaterial;
  slinkySteel: THREE.MeshToonMaterial;
  brass: THREE.MeshToonMaterial;
  cardboard: THREE.MeshToonMaterial;
  tvCabinet: THREE.MeshToonMaterial;
  tvScreen: THREE.MeshBasicMaterial;
  jungleGreen: THREE.MeshToonMaterial;
  goldOrnament: THREE.MeshBasicMaterial;
  navyHookSign: THREE.MeshToonMaterial;
  navyBanner: THREE.MeshToonMaterial;
  pitchSign: THREE.MeshToonMaterial;
  atticWalkSign: THREE.MeshToonMaterial;
  spiralSign: THREE.MeshToonMaterial;
  loanSign: THREE.MeshToonMaterial;
  plankSign: THREE.MeshToonMaterial;
  gimbelsBanner: THREE.MeshToonMaterial;
  soldOutSign: THREE.MeshToonMaterial;
  tvCampaignSign: THREE.MeshToonMaterial;
  antennaSign: THREE.MeshToonMaterial;
  endSign: THREE.MeshToonMaterial;
};

type SetData = {base: Mats; rm: RMats};

export function useSetData(): SetData {
  const base = useMats();
  const rm = useMemo<RMats>(() => {
    const r = ramp;
    return {
      navyDeck: toon({map: paintNavyDeck(), gradientMap: r}),
      navySteel: toon({color: '#536273', gradientMap: r}),
      pipeRed: toon({color: '#a82a26', gradientMap: r}),
      atticWood: new THREE.MeshToonMaterial({map: paintAtticWood(), gradientMap: r}),
      cuttingMat: new THREE.MeshToonMaterial({color: '#1f4d35', gradientMap: r}),
      artDecoFloor: toon({map: paintArtDecoMarble(), gradientMap: r}),
      rotundaWall: toon({map: paintRotundaWall(), gradientMap: r}),
      velvetRed: toon({color: '#8f1e26', gradientMap: r}),
      pineGreen: toon({color: '#1e5232', gradientMap: r}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.day), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: paintSky(LOOK_SKY.golden), side: THREE.BackSide, fog: false}),
      slinkySteel: new THREE.MeshToonMaterial({color: '#9ca8b8', gradientMap: r}),
      brass: new THREE.MeshToonMaterial({color: '#b88b2e', gradientMap: r}),
      cardboard: toon({color: '#c9a672', gradientMap: r}),
      tvCabinet: toon({color: '#4e2c1a', gradientMap: r}),
      tvScreen: new THREE.MeshBasicMaterial({color: '#9ce4f8'}),
      jungleGreen: toon({color: '#2c5e2e', gradientMap: r}),
      goldOrnament: new THREE.MeshBasicMaterial({color: '#ffd24c'}),
      navyHookSign: toon({map: drawPlaque([['NAVY SPRING · 1943', 1.22, '#fbf3e0'], ['ACCIDENTAL HIT TOY', 0.80, '#c8ecff']], {w: 512, h: 256, bg: '#1e3552', border: INK}), gradientMap: r}),
      navyBanner: toon({map: drawPlaque([['USS WARSHIP DECK · 1943', 1.18, '#fbf3e0'], ['NAVAL METER ENGINEERING', 0.80, '#c8ecff']], {w: 768, h: 256, bg: '#20324a', border: INK}), gradientMap: r}),
      pitchSign: toon({map: drawPlaque([['PITCHING WARSHIP HULL', 1.16, '#fbf3e0'], ['NEEDED SPRING STABILIZER', 0.78, '#ffe0b4']], {w: 512, h: 256, bg: '#6e2820', border: INK}), gradientMap: r}),
      atticWalkSign: new THREE.MeshToonMaterial({map: drawPlaque([['STEEL COILS WALK', 1.20, '#fbf3e0'], ['STEP-BY-STEP ON BOARD', 0.78, '#c8ffdc']], {w: 512, h: 256, bg: '#0c2216', border: INK}), gradientMap: r}),
      spiralSign: new THREE.MeshToonMaterial({map: drawPlaque([['80 FT METAL RIBBON', 1.20, '#fbf3e0'], ['WOUND TO 2-INCH SPIRAL', 0.78, '#ffe6b8']], {w: 512, h: 256, bg: '#22120a', border: INK}), gradientMap: r}),
      loanSign: toon({map: drawPlaque([['SLINKY · $500 LOAN', 1.20, '#fbf3e0'], ['MOCKED AS PLAIN WIRE', 0.78, '#ffd8b4']], {w: 512, h: 256, bg: '#5a2422', border: INK}), gradientMap: r}),
      plankSign: toon({map: drawPlaque([['SLOPED PLANK ADDED', 1.20, '#fbf3e0'], ['CROWD SUDDENLY STOPS', 0.78, '#c8ffdc']], {w: 512, h: 256, bg: '#1a423a', border: INK}), gradientMap: r}),
      gimbelsBanner: toon({map: drawPlaque([['GIMBELS PHILADELPHIA · 1945', 1.14, '#fbf3e0'], ['CHRISTMAS ROTUNDA SHOWCASE', 0.76, '#ffe6b8']], {w: 768, h: 256, bg: '#163a35', border: INK}), gradientMap: r}),
      soldOutSign: toon({map: drawPlaque([['400 SLINKYS · SOLD OUT', 1.16, '#fbf3e0'], ['WITHIN TWO HOURS · 1945', 0.78, '#ffe6b8']], {w: 512, h: 256, bg: '#8a1e24', border: INK}), gradientMap: r}),
      tvCampaignSign: toon({map: drawPlaque([['BETTY JAMES · 1963', 1.22, '#fbf3e0'], ['MORTGAGED HOME FOR TV AD', 0.76, '#c8ecff']], {w: 512, h: 256, bg: '#1e3552', border: INK}), gradientMap: r}),
      antennaSign: toon({map: drawPlaque([['250 MILLION+ SOLD', 1.22, '#fbf3e0'], ['EVEN TREE RADIO ANTENNAS', 0.76, '#c8ffdc']], {w: 512, h: 256, bg: '#204524', border: INK}), gradientMap: r}),
      endSign: toon({map: drawPlaque([['1943 -> CLASSIC ICON', 1.20, '#fbf3e0'], ['NAVY COIL & BETTYS SAVE', 0.78, '#ffe6b8']], {w: 512, h: 256, bg: '#6e1c24', border: INK}), gradientMap: r}),
    };
  }, []);
  return {base, rm};
}

type MP = {m: THREE.Material; p?: V3; s?: V3; r?: V3; g?: THREE.BufferGeometry; sh?: boolean; rc?: boolean};
const M: React.FC<MP> = ({m, p, s, r, g = box, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// Animated Helical Steel Slinky Spiral (`stretch` stretches rings, `stepPhase` walks down stairs!)
const SlinkyCoil: React.FC<{
  rm: RMats;
  p?: V3;
  sc?: number;
  rings?: number;
  pitch?: number;
  archAngle?: number;
  stretch?: number;
}> = ({rm, p = [0, 0, 0], sc = 1, rings = 10, pitch = 0.018, archAngle = 0, stretch = 1}) => (
  <group position={p} scale={[sc, sc, sc]} rotation={[0, 0, archAngle]}>
    {Array.from({length: rings}, (_, i) => {
      const t = i / Math.max(1, rings - 1);
      const y = t * pitch * rings * stretch;
      const archX = Math.sin(t * Math.PI) * (stretch > 1.2 ? 0.06 * stretch : 0);
      return (
        <M
          key={i}
          m={rm.slinkySteel}
          g={torus}
          p={[archX, y, 0]}
          s={[0.095, 0.095, 0.06]}
          r={[Math.PI / 2, archAngle * 0.25, 0]}
        />
      );
    })}
  </group>
);

// Zone C: 1943 USS Navy Warship Steel Deck OR 1968 Jungle Antenna Clearing (`hook`, `problem`, `spread`)
const NavyDeckAndRadio: React.FC<{rm: RMats; f: number; lf: number; phase: string; isGolden: boolean}> = ({
  rm, f, lf, phase, isGolden,
}) => {
  const hullRoll = phase === 'problem' ? Math.sin(f * 0.14) * 0.16 : 0;
  const kToy = W('hook', 'सबसे');
  const springStep = phase === 'hook' ? Math.abs(Math.sin(f * 0.16)) : 0.4;
  const hookJump = phase === 'hook' && lf >= 8 ? Math.sin(f * 0.15) * 0.08 : 0;
  const kAnt = W('spread', 'एंटीना');
  const antStretch = phase === 'spread' ? 1.0 + ease(cl((lf - (kAnt - 12)) / 18)) * 2.2 : 1;

  return (
    <group>
      <mesh geometry={new THREE.CylinderGeometry(160, 160, 130, 36, 1, true)} material={isGolden ? rm.skyGold : rm.skyDay} position={[0, 50, 19]} />
      <mesh geometry={new THREE.CircleGeometry(160, 28)} material={rm.skyDay} rotation={[Math.PI / 2, 0, 0]} position={[0, 115, 19]} />
      <M m={phase === 'spread' ? rm.jungleGreen : rm.navyDeck} g={plane} p={[0, 0, 19]} s={[70, 50, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />

      {/* Bulkhead Backdrop Wall with Naval Piping OR Jungle Tree Canopy for Spread */}
      <group position={[0, 0, 12.6]}>
        {phase !== 'spread' ? (
          <group>
            <M m={rm.navySteel} p={[0, 2.8, 0]} s={[12.8, 5.6, 1.4]} />
            <M m={rm.pipeRed} g={cyl} p={[-4.5, 2.8, 0.78]} s={[0.16, 5.4, 0.16]} />
            <M m={rm.pipeRed} g={cyl} p={[4.5, 2.8, 0.78]} s={[0.16, 5.4, 0.16]} />
            <M m={rm.pipeRed} g={cyl} p={[0, 4.6, 0.78]} s={[0.14, 12.5, 0.14]} r={[0, 0, Math.PI / 2]} />
            <M m={rm.navyBanner} g={plane} p={[0, 3.2, 0.76]} s={[4.4, 1.15, 1]} sh={false} />
          </group>
        ) : (
          <group>
            <M m={rm.atticWood} g={cyl} p={[0, 2.4, 0]} s={[0.28, 4.8, 0.28]} />
            <M m={rm.jungleGreen} g={cone} p={[0, 4.8, 0]} s={[2.6, 2.8, 2.6]} />
            <M m={rm.jungleGreen} g={cone} p={[-2.2, 4.2, 0]} s={[2.0, 2.2, 2.0]} />
            <M m={rm.jungleGreen} g={cone} p={[2.2, 4.2, 0]} s={[2.0, 2.2, 2.0]} />
          </group>
        )}
      </group>

      {/* Deck Plinth [0, 0, 17.95] */}
      <group position={[0, 0, 17.95]}>
        <M m={rm.navySteel} p={[0, 0.42, 0]} s={[2.1, 0.84, 0.90]} />

        {phase === 'hook' && (
          <group>
            <M m={rm.navyHookSign} g={plane} p={[0, 0.48, 0.465]} s={[1.05, 0.42, 1]} sh={false} />
            <M m={rm.atticWood} p={[0, 0.86, 0]} s={[1.15, 0.05, 0.45]} />
            <SlinkyCoil
              rm={rm}
              p={[-0.1 + (lf >= kToy ? 0.18 : 0), 0.90 + Math.abs(hookJump), 0]}
              sc={1.35}
              rings={11}
              stretch={1.2 + springStep * 0.7}
            />
          </group>
        )}

        {phase === 'problem' && (
          <group>
            <M m={rm.pitchSign} g={plane} p={[0, 0.48, 0.465]} s={[1.05, 0.42, 1]} sh={false} />
            {/* Pitching Hull Instrument Console */}
            <group position={[0, 0.84, 0]} rotation={[0, 0, hullRoll]}>
              <M m={rm.brass} p={[0, 0.18, 0]} s={[0.85, 0.34, 0.36]} />
              <M m={rm.pipeRed} g={cyl} p={[-0.22, 0.38, 0.05]} s={[0.08, 0.14, 0.08]} />
              <M m={rm.pipeRed} g={cyl} p={[0.22, 0.38, 0.05]} s={[0.08, 0.14, 0.08]} />
            </group>
          </group>
        )}

        {phase === 'spread' && (
          <group>
            <M m={rm.antennaSign} g={plane} p={[0, 0.48, 0.465]} s={[1.05, 0.42, 1]} sh={false} />
            {/* Olive Signal Radio & Branch Holding Stretched Tall Vertical Slinky Antenna */}
            <M m={rm.jungleGreen} p={[-0.35, 0.98, 0]} s={[0.38, 0.28, 0.32]} />
            <M m={rm.atticWood} g={cyl} p={[0.38, 1.32, 0]} s={[0.06, 0.96, 0.06]} />
            <SlinkyCoil rm={rm} p={[0.12, 0.86, 0]} sc={1.15} rings={12} pitch={0.022} stretch={antStretch} />
          </group>
        )}
      </group>
    </group>
  );
};

// Zone B: Clifton Heights Honey Beechwood Attic (`idea`, `build1`)
const BeechwoodAttic: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const kBoard = W('idea', 'तख्ते');
  const walkT = phase === 'idea' ? ease(cl((lf - (kBoard - 12)) / 24)) : 0;
  const kSpiral = W('build1', 'स्पायरल');
  const windFrac = phase === 'build1' ? ease(cl((lf - (kSpiral - 14)) / 18)) : 1;

  return (
    <group>
      <M m={rm.atticWood} g={plane} p={[13.0, 0, 0.4]} s={[6.4, 11.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.atticWood} p={[13.0, 1.8, -5.15]} s={[6.4, 3.6, 0.2]} sh={false} />
      <M m={rm.atticWood} p={[9.95, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.atticWood} p={[16.0, 1.8, 0.4]} s={[0.2, 3.6, 11.6]} sh={false} />
      <M m={rm.tvCabinet} p={[13.0, 3.6, 0.4]} s={[6.4, 0.2, 11.6]} />

      {/* Workbench at [12.0, 0, -1.0] (height 0.80m) */}
      <group position={[12.0, 0, -1.0]}>
        <M m={rm.tvCabinet} p={[0, 0.40, 0]} s={[1.85, 0.80, 0.78]} />
        <M m={rm.cuttingMat} p={[0, 0.81, 0]} s={[1.45, 0.025, 0.62]} />

        {phase === 'idea' && (
          <group>
            <M m={rm.atticWalkSign} g={plane} p={[0, 0.52, 0.40]} s={[0.96, 0.34, 1]} sh={false} />
            {/* Small shelf on left where coil drops down & steps smoothly across board */}
            <M m={rm.brass} p={[-0.45, 0.96, 0]} s={[0.36, 0.28, 0.32]} />
            <M m={rm.atticWood} p={[0.18, 0.86, 0]} s={[0.85, 0.04, 0.34]} />
            <SlinkyCoil
              rm={rm}
              p={[-0.42 + walkT * 0.85, 1.12 * (1 - walkT) + 0.89 * walkT + Math.abs(Math.sin(walkT * Math.PI * 3)) * 0.10, 0]}
              sc={1.15}
              rings={10}
              stretch={1.1 + Math.sin(walkT * Math.PI * 2) * 0.3}
            />
          </group>
        )}

        {phase === 'build1' && (
          <group>
            <M m={rm.spiralSign} g={plane} p={[0, 0.52, 0.40]} s={[0.96, 0.34, 1]} sh={false} />
            {/* Wire Spool (left) feeding compressed 2-inch steel spiral (right) */}
            <group position={[-0.38, 0.96, 0]}>
              <M m={rm.slinkySteel} g={cyl} p={[0, 0, 0]} s={[0.14, 0.24, 0.14]} r={[0, 0, Math.PI / 2]} />
              <M m={rm.brass} g={cyl} p={[-0.13, 0, 0]} s={[0.18, 0.02, 0.18]} r={[0, 0, Math.PI / 2]} />
              <M m={rm.brass} g={cyl} p={[0.13, 0, 0]} s={[0.18, 0.02, 0.18]} r={[0, 0, Math.PI / 2]} />
            </group>
            <SlinkyCoil
              rm={rm}
              p={[0.28, 0.83, 0]}
              sc={1.25}
              rings={Math.max(4, Math.round(4 + windFrac * 9))}
              pitch={0.015}
              stretch={1.0}
            />
          </group>
        )}
      </group>
    </group>
  );
};

// Zone A: 1945 Gimbels Art-Deco Rotunda, 4-Tier Crimson Staircase & 1963 TV Living Room (`mock`, `worse`, `turn`, `deal`, `end`)
const GimbelsArtDeco: React.FC<{rm: RMats; f: number; lf: number; phase: string}> = ({rm, f, lf, phase}) => {
  const kRamp = W('worse', 'ढलान');
  const showPlank = phase === 'worse' ? ease(cl((lf - kRamp) / 14)) : phase === 'turn' ? 1 : 0;
  const slinkyWalkT = phase === 'turn' ? ((lf * 0.035) % 1) : 0;
  const stairWalk = phase === 'end' ? ((f * 0.035) % 1) : 0;

  return (
    <group>
      <M m={rm.artDecoFloor} g={plane} p={[-15.0, 0, 3.2]} s={[12.5, 18.0, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={rm.rotundaWall} p={[-15.0, 1.95, -5.35]} s={[12.5, 3.9, 0.2]} sh={false} />
      <M m={rm.rotundaWall} p={[-21.1, 1.95, 3.2]} s={[0.2, 3.9, 18.0]} sh={false} />
      <M m={rm.rotundaWall} p={[-8.9, 1.95, 3.2]} s={[0.2, 3.9, 18.0]} sh={false} />
      <M m={rm.tvCabinet} p={[-15.0, 3.9, 3.2]} s={[12.5, 0.2, 18.0]} />

      {/* Festive Illuminated Christmas Tree & Brass Columns behind Showcase */}
      <M m={rm.brass} g={cyl} p={[-18.8, 1.95, -4.9]} s={[0.22, 3.9, 0.22]} />
      <M m={rm.brass} g={cyl} p={[-11.2, 1.95, -4.9]} s={[0.22, 3.9, 0.22]} />
      <group position={[-12.2, 0, -4.15]}>
        <M m={rm.pineGreen} g={cone} p={[0, 1.5, 0]} s={[1.25, 2.8, 1.25]} />
        <M m={rm.goldOrnament} g={cyl} p={[0, 3.0, 0]} s={[0.14, 0.14, 0.14]} />
      </group>
      <M m={rm.gimbelsBanner} g={plane} p={[-15.0, 2.95, -5.2]} s={[3.5, 0.95, 1]} sh={false} />

      {/* Rotunda Centerpiece Pedestal [-15.0, 0, -1.35] */}
      <group position={[-15.0, 0, -1.35]}>
        <M m={rm.velvetRed} p={[0, 0.44, 0]} s={[1.85, 0.88, 0.80]} />

        {phase === 'mock' && (
          <group>
            <M m={rm.loanSign} g={plane} p={[0, 0.50, 0.415]} s={[1.05, 0.42, 1]} sh={false} />
            <M m={rm.cardboard} p={[-0.35, 0.99, 0]} s={[0.32, 0.22, 0.28]} />
            <SlinkyCoil rm={rm} p={[0.28, 0.90, 0]} sc={1.25} rings={10} />
          </group>
        )}

        {phase === 'worse' && (
          <group>
            <M m={rm.plankSign} g={plane} p={[0, 0.50, 0.415]} s={[1.05, 0.42, 1]} sh={false} />
            {[-0.45, -0.05].map((bx, i) => (
              <M key={i} m={rm.cardboard} p={[bx, 0.99, -0.05]} s={[0.30, 0.22, 0.26]} />
            ))}
            {showPlank > 0.05 && (
              <group position={[0.38, 0.96, 0]} rotation={[0, 0, -0.34 * showPlank]}>
                <M m={rm.atticWood} p={[0, 0, 0]} s={[0.65, 0.04, 0.34]} />
              </group>
            )}
          </group>
        )}

        {phase === 'turn' && (
          <group>
            <M m={rm.soldOutSign} g={plane} p={[0, 0.50, 0.415]} s={[1.05, 0.42, 1]} sh={false} />
            <M m={rm.atticWood} p={[0, 1.00, 0]} s={[1.15, 0.04, 0.36]} r={[0, 0, -0.30]} />
            <SlinkyCoil
              rm={rm}
              p={[-0.42 + slinkyWalkT * 0.88, 1.18 - slinkyWalkT * 0.28 + Math.sin(slinkyWalkT * Math.PI * 3) * 0.08, 0]}
              sc={1.2}
              rings={10}
              stretch={1.2}
            />
          </group>
        )}

        {phase === 'deal' && (
          <group>
            <M m={rm.tvCampaignSign} g={plane} p={[0, 0.50, 0.415]} s={[1.05, 0.42, 1]} sh={false} />
            {/* 1963 Retro Walnut Rabbit-Ear CRT TV Broadcasting Animated Slinky! */}
            <group position={[0, 1.12, 0]}>
              <M m={rm.tvCabinet} p={[0, 0, 0]} s={[0.72, 0.48, 0.38]} />
              <M m={rm.tvScreen} g={plane} p={[-0.06, 0, 0.195]} s={[0.46, 0.34, 1]} sh={false} />
              <M m={rm.brass} p={[0.25, 0.1, 0.20]} s={[0.07, 0.07, 0.02]} />
              <M m={rm.brass} p={[0.25, -0.04, 0.20]} s={[0.07, 0.07, 0.02]} />
              {/* Rabbit-ear antennas */}
              <M m={rm.slinkySteel} p={[-0.12, 0.38, 0]} s={[0.02, 0.34, 0.02]} r={[0, 0, 0.48]} />
              <M m={rm.slinkySteel} p={[0.12, 0.38, 0]} s={[0.02, 0.34, 0.02]} r={[0, 0, -0.48]} />
              {/* Mini Slinky cleanly in front of TV glass screen */}
              <SlinkyCoil rm={rm} p={[-0.06, -0.09, 0.25]} sc={0.62} rings={8} stretch={1.15 + Math.sin(f * 0.2) * 0.25} />
            </group>
          </group>
        )}

        {phase === 'end' && (
          <group>
            <M m={rm.endSign} g={plane} p={[0, 0.50, 0.415]} s={[1.05, 0.42, 1]} sh={false} />
            {/* 4-Tier Crimson Carpeted Staircase sitting flush at y=0.88 */}
            {[0, 1, 2, 3].map((step) => {
              const h = (4 - step) * 0.09;
              return (
                <M key={step} m={rm.velvetRed} p={[-0.45 + step * 0.30, 0.88 + h / 2, 0]} s={[0.31, h, 0.46]} />
              );
            })}
            <SlinkyCoil
              rm={rm}
              p={[-0.45 + stairWalk * 0.90, 1.24 - stairWalk * 0.27 + Math.abs(Math.sin(stairWalk * Math.PI * 3)) * 0.09, 0]}
              sc={1.15}
              rings={10}
              stretch={1.25}
            />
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
  const inNavy = ['hook', 'problem', 'spread'].includes(sh.name);
  const inAttic = ['idea', 'build1'].includes(sh.name);
  const inRotunda = ['mock', 'worse', 'turn', 'deal', 'end'].includes(sh.name);
  return (
    <>
      {inNavy && <NavyDeckAndRadio rm={rm} f={f} lf={sh.lf} phase={sh.name} isGolden={tod === 'golden'} />}
      {inAttic && <BeechwoodAttic rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
      {inRotunda && <GimbelsArtDeco rm={rm} f={f} lf={sh.lf} phase={sh.name} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
