// Set, props & textures for 02_brannock:
//   - Park-Brannock Shoe Store (x = -4.1..4.1, z = -12..4.12) with carpet runner, shoe-box racks, bench, demo table
//   - Midnight Workshop (x = 10..14, z = -1.5..4.0) behind the facade slot with night window, blueprints, Erector box
//   - Downtown Street (Town, StreetClock, Cars) including the existing SHOES storefront at x = 25.4..30.4
//   - Hero Props: RitzStick, ErectorPrototype, CarsAxleDemo, BrannockDevice, ArmyBootCrates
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
  drawTin,
  drawWallpaper,
  drawWood,
} from '../../engine/look/draw';
import {ease, pop, shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '02_brannock/voice.wav',
  bed: '02_brannock/bed.wav',
};

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const toon = lookToon;
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const sph = new THREE.SphereGeometry(1, 16, 12);
const plane = new THREE.PlaneGeometry(1, 1);
const circ = new THREE.CircleGeometry(1, 24);
const cone = new THREE.CylinderGeometry(0.3, 1, 1, 18, 1, true);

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
function paintCarpet() {
  const c = cv(256, 512), g = c.getContext('2d')!;
  g.fillStyle = '#8e2d26';
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#6f211c';
  for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 6);
  g.fillStyle = '#e8b64a';
  g.fillRect(14, 0, 12, 512);
  g.fillRect(230, 0, 12, 512);
  g.fillStyle = '#2f6f73';
  g.fillRect(32, 0, 10, 512);
  g.fillRect(214, 0, 10, 512);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.strokeRect(3, 3, 250, 506);
  const t = tex(c, true);
  t.repeat.set(1, 4);
  return t;
}

function paintShoeWindow() {
  const c = cv(256, 208), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 208);
  gr.addColorStop(0, '#8a5a36');
  gr.addColorStop(1, '#3d2518');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 208);
  g.fillStyle = '#2a5f9a';
  g.fillRect(0, 150, 256, 58);
  g.fillStyle = '#f2e3c0';
  g.fillRect(0, 144, 256, 8);
  // shoe silhouettes on display pedestals
  const cols = ['#5a3420', '#241726', '#b2391f', '#8a5530'];
  for (let i = 0; i < 4; i++) {
    const x = 36 + i * 54, y = 122 - (i % 2) * 18;
    g.fillStyle = '#d8b060';
    g.fillRect(x - 16, y + 14, 34, 6);
    g.fillStyle = cols[i];
    g.beginPath();
    g.moveTo(x - 18, y + 12);
    g.lineTo(x + 22, y + 12);
    g.lineTo(x + 22, y + 2);
    g.lineTo(x + 2, y - 4);
    g.lineTo(x - 2, y - 16);
    g.lineTo(x - 18, y - 16);
    g.closePath();
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.fillStyle = '#f6e7b4';
  g.font = `900 20px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('PARK-BRANNOCK', 128, 28);
  g.font = `900 15px ${FONT}`;
  g.fillText('FINE FOOTWEAR', 128, 48);
  return tex(c);
}

function paintNavyAwning() {
  const c = cv(512, 128), g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#f4e8c8' : '#2a5f9a';
    g.fillRect(i * 32, 0, 32, 128);
    g.fillStyle = 'rgba(36,23,38,.18)';
    g.fillRect(i * 32, 0, 3, 128);
  }
  return tex(c);
}

function paintNightWindow() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#142254');
  gr.addColorStop(1, '#2b407e');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  // bright crescent moon & stars
  g.fillStyle = '#ffe98a';
  g.beginPath();
  g.arc(178, 66, 32, 0, 7);
  g.fill();
  g.fillStyle = '#18285e';
  g.beginPath();
  g.arc(194, 58, 26, 0, 7);
  g.fill();
  g.fillStyle = '#ffffff';
  for (const [x, y, r] of [[42, 48, 4.5], [88, 34, 3.5], [122, 78, 4], [58, 118, 3.5], [218, 128, 3.5], [148, 148, 3]]) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  g.fillStyle = '#0e1328';
  g.fillRect(0, 188, 256, 68);
  g.fillRect(24, 152, 54, 40);
  g.fillRect(102, 168, 66, 30);
  return tex(c);
}

function paintErectorMetal() {
  const c = cv(256, 64), g = c.getContext('2d')!;
  g.fillStyle = '#d4dae2';
  g.fillRect(0, 0, 256, 64);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.strokeRect(3, 3, 250, 58);
  for (let i = 0; i < 8; i++) {
    const x = 18 + i * 31;
    g.beginPath();
    g.arc(x, 32, 9, 0, 7);
    g.fillStyle = '#2c2834';
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = '#7c8490';
    g.stroke();
  }
  return tex(c);
}

function paintBrannockPlate() {
  const c = cv(256, 640), g = c.getContext('2d')!;
  g.fillStyle = '#dce2ea';
  g.fillRect(0, 0, 256, 640);
  g.lineWidth = 10;
  g.strokeStyle = INK;
  g.strokeRect(5, 5, 246, 630);
  // central engraved size strip
  g.fillStyle = '#1f232c';
  g.fillRect(92, 46, 72, 530);
  g.fillStyle = '#f6f1e4';
  g.font = `900 22px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 9; i++) {
    const y = 90 + i * 54;
    g.fillRect(96, y - 16, 16, 4);
    g.fillRect(144, y - 16, 16, 4);
    g.fillText(String(12 - i), 128, y);
  }
  // side scale ticks (width + arch)
  g.fillStyle = '#241726';
  for (let y = 160; y < 440; y += 26) {
    g.fillRect(18, y, 28, 5);
    g.fillRect(210, y, 28, 5);
  }
  g.font = `900 20px ${FONT}`;
  g.fillStyle = '#b2391f';
  g.fillText('BRANNOCK', 128, 28);
  g.fillStyle = INK;
  g.font = `900 16px ${FONT}`;
  g.fillText('ARCH', 48, 128);
  g.fillText('WIDTH', 208, 128);
  return tex(c);
}

function paintBlueprint() {
  const c = cv(512, 384), g = c.getContext('2d')!;
  g.fillStyle = '#264d7e';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(220,240,255,0.2)';
  g.lineWidth = 2;
  for (let x = 24; x < 512; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 24; y < 384; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#f6f4ec';
  g.lineWidth = 6;
  g.strokeRect(12, 12, 488, 360);
  // foot outline + 3 measurement arrows
  g.beginPath();
  g.ellipse(256, 200, 62, 118, 0, 0, 7);
  g.stroke();
  g.strokeStyle = '#ffd25a';
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(140, 82); g.lineTo(140, 318); g.stroke(); // length
  g.beginPath(); g.moveTo(192, 165); g.lineTo(320, 165); g.stroke(); // width
  g.beginPath(); g.moveTo(352, 165); g.lineTo(352, 318); g.stroke(); // arch
  g.fillStyle = '#ffd25a';
  g.font = `900 22px ${FONT}`;
  g.fillText('LEN + WIDTH + ARCH', 130, 52);
  return tex(c);
}

function paintRulerWood() {
  const c = cv(512, 64), g = c.getContext('2d')!;
  g.fillStyle = '#d4a660';
  g.fillRect(0, 0, 512, 64);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.strokeRect(3, 3, 506, 58);
  g.fillStyle = INK;
  for (let i = 1; i < 16; i++) g.fillRect(i * 32, 0, 4, i % 2 ? 18 : 28);
  g.font = `900 22px ${FONT}`;
  g.fillText('WOOD STICK', 180, 48);
  return tex(c);
}

function useBrannockMats() {
  return useMemo(() => {
    const wp = drawWallpaper(1.333);
    wp.repeat.set(6, 1);
    const wpS = drawWallpaper(2);
    wpS.repeat.set(9, 1);
    const brick = drawBrick('#a84a2a', '#cdbb98');
    brick.repeat.set(8.2, 4.6);
    const planks = drawWood('#a87a48', {planks: 6, seed: 11});
    planks.repeat.set(4, 8);
    const workFloor = drawWood('#7d5434', {planks: 5, seed: 8});
    workFloor.repeat.set(3, 3.6);
    const workWall = drawWood('#8a6a48', {planks: 6, vertical: true, seed: 17});
    workWall.repeat.set(3, 1);
    const tin = drawTin();
    tin.repeat.set(8, 16);
    const plq = (l: [string, number, string?][], o: any = {}) =>
      toon({map: drawPlaque(l, o), emissive: '#2c1c0c'});
    return {
      floorOak: toon({map: planks}),
      carpet: toon({map: paintCarpet()}),
      wall: toon({map: wp}),
      wallS: toon({map: wpS}),
      tin: toon({map: tin}),
      facade: toon({map: brick}),
      workFloor: toon({map: workFloor}),
      workWall: toon({map: workWall}),
      peg: toon({map: drawPegboard()}),
      nightWin: new THREE.MeshBasicMaterial({map: paintNightWindow()}),
      shoeWin: new THREE.MeshBasicMaterial({map: paintShoeWindow(), color: new THREE.Color(0.95, 0.9, 0.85)}),
      dayWin: new THREE.MeshBasicMaterial({map: drawDay(), color: new THREE.Color(1.2, 1.15, 1.05)}),
      navy: toon({color: '#2a5f9a'}),
      navyAwning: toon({map: paintNavyAwning(), side: THREE.DoubleSide}),
      navyD: toon({color: '#1e3f68'}),
      cream: toon({color: '#f4ecd2', side: THREE.DoubleSide}),
      leather: toon({color: '#6b3a22'}),
      leatherD: toon({color: '#4a2416'}),
      burgundy: toon({color: '#8e2d26'}),
      erectorBox: plq([['ERECTOR', 2, '#f6e7b4'], ['SET No. 4', 1, '#f2c23a']], {w: 512, h: 320, bg: '#b2391f', border: '#f2e3c0'}),
      erectorMetal: toon({map: paintErectorMetal()}, 1.2),
      brannockPlate: toon({map: paintBrannockPlate()}, 1.2),
      brannockSlider: toon({color: '#c8432a'}, 0.9),
      blueprint: toon({map: paintBlueprint(), emissive: '#10243d'}),
      rulerWood: toon({map: paintRulerWood()}),
      storeSign: plq([['PARK-BRANNOCK', 2.4, '#f6e7b4'], ['SHOES · SYRACUSE N.Y.', 0.9, '#e9b64a']], {w: 1024, h: 288, bg: '#2a5f9a', border: '#c8432a', inner: '#e9b64a', rivets: true}),
      aframe: plq([['SYRACUSE', 1.2, '#f6e7b4'], ['SHOES', 1.5, '#e9b64a']], {w: 512, h: 640, bg: '#2a5f9a', border: '#f2e3c0'}),
      pennant: plq([['SYRACUSE', 1.2, '#f6e7b4'], ['1925', 1.2, '#f2992a']], {w: 512, h: 256, bg: '#27493f', border: '#f2992a'}),
      wallChart: plq([['FOOT SIZE', 1.3, '#241726'], ['1  2  3  4  5', 1, '#b2391f'], ['WOOD STICK', 0.9, '#2a5f9a']], {w: 512, h: 640, bg: '#f4ecd2', border: '#241726'}),
      armyCrate: plq([['U.S. ARMY', 1.4, '#241726'], ['BOOTS · FIT', 0.9, '#241726']], {w: 512, h: 320, bg: '#7b8a58', border: '#241726'}),
      brannockCrate: plq([['BRANNOCK', 1.5, '#f6e7b4'], ['DEVICE CO.', 1.0, '#e9b64a']], {w: 512, h: 256, bg: '#2a5f9a', border: '#f6e7b4'}),
      calMat: toon({color: '#f4ecd2'}),
      carRed: toon({color: '#c8432a'}, 1.0),
      carTeal: toon({color: '#2f6f73'}, 1.0),
      goldHighlight: new THREE.MeshBasicMaterial({color: '#ffd24a'}),
      chrome: new THREE.MeshMatcapMaterial({matcap: drawMatcap('chrome')}),
      brass: new THREE.MeshMatcapMaterial({matcap: drawMatcap('brass')}),
      clock: toon({map: drawClock()}),
      regKeys: toon({map: drawRegister()}),
      regTag: new THREE.MeshBasicMaterial({map: drawTag()}),
      shoeBoxCols: ['#d0532f', '#2a5f9a', '#f2b234', '#2f6f73', '#a8443a', '#e8c49a'].map((c) => toon({color: c})),
      boxLabel: toon({color: '#f6f1e4'}),
    };
  }, []);
}
type BMats = ReturnType<typeof useBrannockMats>;
export type SetData = {base: Mats; b: BMats};
export const useSetData = (): SetData => ({base: useMats(), b: useBrannockMats()});

const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p: V3; s: V3; r?: V3; sh?: boolean; rc?: boolean}> = ({
  g = box,
  m,
  p,
  s,
  r,
  sh = true,
  rc = true,
}) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />;

// ---------- Shoe boxes along left & right walls ----------
const ShoeRacks: React.FC<{b: BMats; base: Mats}> = ({b, base}) => {
  const boxes = useMemo(() => {
    const arr: {p: V3; col: number}[] = [];
    for (const side of [-1, 1]) {
      for (let row = 0; row < 4; row++) {
        for (let z = -10.3; z <= -2.1; z += 0.56) {
          const idx = Math.abs(Math.round(z * 11 + row * 7 + side * 3)) % b.shoeBoxCols.length;
          arr.push({p: [side * 3.6, 0.34 + row * 0.48, z], col: idx});
        }
      }
    }
    return arr;
  }, [b.shoeBoxCols.length]);
  return (
    <group>
      {[-3.62, 3.62].map((x) => (
        <group key={x}>
          {[0.2, 0.68, 1.16, 1.64, 2.12].map((y) => (
            <M key={y} m={base.shelfBoard} p={[x, y, -6.2]} s={[0.56, 0.04, 8.9]} />
          ))}
          {[-10.6, -8.4, -6.2, -4.0, -1.8].map((z) => (
            <M key={z} m={base.woodD} p={[x + (x < 0 ? 0.25 : -0.25), 1.18, z]} s={[0.06, 2.3, 0.08]} />
          ))}
        </group>
      ))}
      {boxes.map((it, i) => (
        <group key={i} position={it.p}>
          <M m={b.shoeBoxCols[it.col]} p={[0, 0, 0]} s={[0.38, 0.22, 0.44]} sh={false} />
          <M m={b.boxLabel} p={[it.p[0] < 0 ? 0.195 : -0.195, 0, 0]} s={[0.01, 0.08, 0.14]} sh={false} />
        </group>
      ))}
    </group>
  );
};

// ---------- Hero props ----------
/** Plain flat wooden Ritz stick */
const RitzStick: React.FC<{b: BMats; p: V3; ry?: number; sc?: number}> = ({b, p, ry = 0, sc = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={sc}>
    <M m={b.rulerWood} p={[0, 0.015, 0]} s={[0.52, 0.024, 0.08]} />
    <M m={b.brass} p={[-0.26, 0.025, 0]} s={[0.03, 0.055, 0.09]} />
    <M m={b.leather} p={[0.1, 0.045, 0]} s={[0.04, 0.06, 0.095]} />
  </group>
);

/** Erector-set metal prototype + red tin box (k = build progress 0..1) */
const ErectorPrototype: React.FC<{b: BMats; p: V3; ry?: number; sc?: number; k?: number}> = ({b, p, ry = 0, sc = 1, k = 1}) => {
  const s1 = ease(Math.min(1, k * 2.2));
  const s2 = ease(Math.max(0, Math.min(1, (k - 0.35) * 2.2)));
  const s3 = ease(Math.max(0, Math.min(1, (k - 0.65) * 3)));
  return (
    <group position={p} rotation={[0, ry, 0]} scale={sc}>
      {/* Red "ERECTOR" box beside the prototype */}
      <group position={[-0.22, 0.045, -0.06]} rotation={[0, 0.25, 0]}>
        <M m={b.erectorBox} p={[0, 0, 0]} s={[0.24, 0.09, 0.16]} />
      </group>
      {/* Metal prototype strips */}
      <group position={[0.08, 0.015, 0.03]}>
        {s1 > 0.02 && <M m={b.erectorMetal} p={[0, 0.01, 0]} s={[0.42 * pop(s1), 0.02, 0.1]} />}
        {s2 > 0.02 && (
          <>
            <M m={b.erectorMetal} p={[-0.14, 0.045, 0]} s={[0.04, 0.08 * pop(s2), 0.12]} />
            <M m={b.erectorMetal} p={[0.08, 0.025, 0]} s={[0.06, 0.024, 0.24 * pop(s2)]} />
          </>
        )}
        {s3 > 0.02 && (
          <>
            <M m={b.brass} g={cyl} p={[-0.14, 0.09, 0]} s={[0.022 * pop(s3), 0.025, 0.022 * pop(s3)]} />
            <M m={b.brass} g={cyl} p={[0.08, 0.045, 0.06]} s={[0.02 * pop(s3), 0.03, 0.02 * pop(s3)]} />
            <M m={b.brannockSlider} p={[0.08, 0.04, 0.1]} s={[0.04, 0.03, 0.07 * pop(s3)]} />
          </>
        )}
      </group>
    </group>
  );
};

/** Two identical-length cars on a stepped two-tier display so both side profiles & axle gaps are 100% clear */
const CarsAxleDemo: React.FC<{b: BMats; base: Mats; p: V3; pulse?: number}> = ({b, base, p, pulse = 0}) => {
  const mkCar = (col: THREE.Material, y: number, z: number, axleOff: number) => (
    <group position={[0, y, z]}>
      {/* identical 0.56 m car bodies */}
      <M m={col} p={[0, 0.055, 0]} s={[0.56, 0.07, 0.16]} />
      <M m={col} p={[-0.03, 0.115, 0]} s={[0.3, 0.065, 0.14]} />
      <M m={b.cream} p={[-0.03, 0.115, 0]} s={[0.24, 0.04, 0.145]} sh={false} />
      {[-axleOff, axleOff].map((ax, i) => (
        <group key={i} position={[ax, 0.02, 0]}>
          {[-0.085, 0.085].map((wz, j) => (
            <group key={j} position={[0, 0, wz]} rotation={[Math.PI / 2, 0, 0]}>
              <M m={base.tire} g={cyl} p={[0, 0, 0]} s={[0.048, 0.026, 0.048]} />
              <M m={pulse > 0.1 ? b.goldHighlight : b.cream} g={cyl} p={[0, 0, 0]} s={[0.028 * (1 + 0.25 * pulse), 0.029, 0.028 * (1 + 0.25 * pulse)]} sh={false} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
  return (
    <group position={p}>
      {/* white calibration base + upright end rails proving identical total length */}
      <M m={b.calMat} p={[0, 0.006, 0]} s={[0.68, 0.012, 0.54]} />
      <M m={base.woodD} p={[0, 0.08, -0.14]} s={[0.62, 0.14, 0.22]} />
      {[-0.29, 0.29].map((x) => (
        <M key={x} m={b.brannockSlider} p={[x, 0.16, 0]} s={[0.016, 0.3, 0.5]} sh={false} />
      ))}
      {mkCar(b.carTeal, 0.035, 0.15, 0.22)}
      {mkCar(b.carRed, 0.175, -0.14, 0.085)}
    </group>
  );
};

/** Finished polished Brannock Device with 3 animated sliders (length, width, arch) */
const BrannockDevice: React.FC<{b: BMats; base: Mats; p: V3; ry?: number; sc?: number; l?: number; w?: number; a?: number}> = ({
  b,
  base,
  p,
  ry = 0,
  sc = 1,
  l = 0.65,
  w = 0.6,
  a = 0.6,
}) => (
  <group position={p} rotation={[0, ry, 0]} scale={sc}>
    {/* main metallic sole plate */}
    <M m={b.brannockPlate} p={[0, 0.014, 0]} s={[0.24, 0.022, 0.58]} />
    {/* curved heel cup */}
    <M m={base.iron} p={[0, 0.05, 0.25]} s={[0.22, 0.065, 0.07]} />
    {/* 1) Length toe slider (slides along central rail) */}
    <group position={[0, 0.036, 0.04 - l * 0.2]}>
      <M m={b.chrome} p={[0, 0, 0]} s={[0.12, 0.03, 0.05]} />
      <M m={b.brannockSlider} p={[0, 0.02, 0]} s={[0.04, 0.025, 0.03]} />
    </group>
    {/* 2) Width lateral slider */}
    <group position={[0.08 + w * 0.055, 0.034, -0.05]}>
      <M m={b.chrome} p={[0, 0, 0]} s={[0.03, 0.04, 0.18]} />
      <M m={b.brannockSlider} p={[0, 0.025, 0]} s={[0.035, 0.022, 0.05]} />
    </group>
    {/* 3) Arch ball-of-foot pointer slider */}
    <group position={[-0.125, 0.038, 0.12 - a * 0.16]}>
      <M m={b.brass} p={[0.02, 0, 0]} s={[0.055, 0.032, 0.045]} />
      <M m={b.brannockSlider} p={[0.055, 0.01, 0]} s={[0.05, 0.022, 0.025]} />
    </group>
  </group>
);

/** Army boots + crates for [spread] */
const ArmyBootCrate: React.FC<{b: BMats; base: Mats; p: V3}> = ({b, base, p}) => (
  <group position={p}>
    <M m={b.armyCrate} p={[0, 0.26, 0]} s={[0.85, 0.52, 0.56]} />
    <M m={b.armyCrate} p={[-0.22, 0.68, -0.02]} s={[0.45, 0.32, 0.44]} r={[0, 0.12, 0]} />
    <M m={b.brannockCrate} p={[0.24, 0.62, 0.04]} s={[0.38, 0.2, 0.36]} r={[0, -0.15, 0]} />
    {/* pair of laced brown boots on top */}
    {[-0.08, 0.08].map((dx, i) => (
      <group key={i} position={[-0.22 + dx, 0.84, 0.02]} rotation={[0, 0.1, 0]}>
        <M m={b.leatherD} p={[0, 0.02, 0.02]} s={[0.1, 0.04, 0.24]} />
        <M m={b.leather} p={[0, 0.12, -0.04]} s={[0.095, 0.18, 0.12]} />
        <M m={b.leather} p={[0, 0.06, 0.06]} s={[0.095, 0.07, 0.12]} />
      </group>
    ))}
    <BrannockDevice b={b} base={base} p={[0.24, 0.72, 0.04]} sc={0.62} ry={0.25} />
  </group>
);

const Pendant: React.FC<{b: BMats; base: Mats; p: V3}> = ({b, base, p}) => (
  <group position={p}>
    <M m={base.iron} g={cyl} p={[0, 0.35, 0]} s={[0.01, 0.7, 0.01]} sh={false} rc={false} />
    <M m={b.navy} g={cone} p={[0, 0.08, 0]} s={[0.42, 0.18, 0.42]} sh={false} rc={false} />
    <M m={base.lamp} g={sph} p={[0, -0.03, 0]} s={[0.07, 0.07, 0.07]} sh={false} rc={false} />
  </group>
);

// ---------- Complete Park-Brannock Shoe Store + Midnight Workshop ----------
const ShoeStoreSet: React.FC<{b: BMats; base: Mats}> = ({b, base}) => {
  const pend: V3[] = [[0, 2.95, -8.2], [0, 2.95, -4.5], [0, 2.95, 0.5]];
  return (
    <group>
      {/* Store floor, walls, ceiling */}
      <M m={b.floorOak} g={plane} p={[0, 0, -4]} s={[8.2, 16.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={b.carpet} g={plane} p={[0, 0.008, -3.5]} s={[2.2, 12.2, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={b.wall} p={[0, 1.85, -12.0]} s={[8.2, 3.7, 0.12]} />
      <M m={b.wallS} p={[-4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={b.wallS} p={[4.05, 1.85, -4.0]} s={[0.12, 3.7, 16.0]} />
      <M m={b.wall} p={[-2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={b.wall} p={[2.65, 1.85, 4.0]} s={[2.8, 3.7, 0.12]} />
      <M m={b.wall} p={[0, 3.15, 4.0]} s={[2.5, 1.1, 0.12]} />
      <M m={b.tin} g={plane} p={[0, 3.68, -4]} s={[8.2, 16.2, 1]} r={[Math.PI / 2, 0, 0]} sh={false} rc={false} />
      <M m={base.roof} p={[0, 3.8, -4]} s={[8.3, 0.2, 16.4]} sh={false} />
      {[-10, -7, -4, -1, 2].map((z) => (
        <M key={z} m={base.woodD} p={[0, 3.55, z]} s={[8.0, 0.18, 0.22]} sh={false} rc={false} />
      ))}
      {pend.map((p, i) => <Pendant key={i} b={b} base={base} p={p} />)}

      {/* Side shelves & wall decor */}
      <ShoeRacks b={b} base={base} />
      <M m={b.wallChart} p={[-1.6, 2.1, -11.92]} s={[0.9, 1.1, 0.04]} sh={false} />
      <M m={b.clock} g={circ} p={[2.4, 2.2, -11.92]} s={[0.32, 0.32, 1]} sh={false} rc={false} />
      <M m={b.pennant} p={[0, 2.5, -11.92]} s={[1.4, 0.65, 0.04]} sh={false} />

      {/* Fitting bench on right */}
      <group position={[2.52, 0, -4.45]}>
        <M m={base.woodD} p={[0, 0.22, 0]} s={[0.62, 0.44, 2.3]} />
        <M m={b.burgundy} p={[0, 0.48, 0]} s={[0.66, 0.1, 2.34]} />
      </group>

      {/* Checkout counter + register front-left */}
      <group position={[-2.5, 0, 1.6]}>
        <M m={base.counter} p={[0, 0.45, 0]} s={[1.6, 0.9, 0.72]} />
        <M m={base.counterTop} p={[0, 0.94, 0]} s={[1.7, 0.08, 0.82]} />
        <M m={b.brass} p={[-0.2, 1.08, 0]} s={[0.45, 0.22, 0.38]} />
        <M m={b.regKeys} g={plane} p={[-0.2, 1.22, 0.12]} s={[0.4, 0.14, 1]} r={[-0.5, 0, 0]} sh={false} />
        <M m={b.regTag} g={plane} p={[-0.2, 1.32, 0.02]} s={[0.26, 0.1, 1]} sh={false} />
      </group>

      {/* Oak demonstration table at rear ([turn], [reason], [three]) */}
      <group position={[0.35, 0, -8.2]}>
        <M m={base.wood} p={[0, 0.72, 0]} s={[1.42, 0.07, 0.84]} />
        {[[-0.6, -0.34], [0.6, -0.34], [-0.6, 0.34], [0.6, 0.34]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.35, z]} s={[0.08, 0.7, 0.08]} />
        ))}
      </group>

      {/* Front windows inside & outside + open double doors */}
      {[-2.4, 2.4].map((x) => (
        <group key={x}>
          <M m={b.dayWin} g={plane} p={[x, 1.55, 3.93]} r={[0, Math.PI, 0]} s={[1.9, 1.5, 1]} sh={false} rc={false} />
          <M m={b.shoeWin} g={plane} p={[x, 1.55, 4.19]} s={[1.9, 1.55, 1]} sh={false} rc={false} />
          <M m={b.navyD} p={[x, 0.74, 4.21]} s={[2.0, 0.08, 0.12]} />
          <M m={b.navyD} p={[x, 2.36, 4.21]} s={[2.0, 0.08, 0.12]} />
        </group>
      ))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.18, 0, 4.08]} rotation={[0, sx * -1.35, 0]}>
          <M m={b.navyD} p={[-sx * 0.55, 1.3, 0]} s={[1.1, 2.6, 0.06]} />
          <M m={base.glass} g={plane} p={[-sx * 0.55, 1.48, 0.04]} s={[0.88, 1.55, 1]} sh={false} rc={false} />
        </group>
      ))}

      {/* Exterior facade matching 1930s downtown block */}
      {[-1, 1].map((sx) => (
        <group key={'f' + sx}>
          <M m={b.facade} p={[sx * 2.65, 2.3, 4.12]} s={[2.9, 4.6, 0.12]} />
          <M m={b.navy} p={[sx * 2.65, 0.3, 4.21]} s={[2.9, 0.6, 0.1]} />
        </group>
      ))}
      <M m={b.facade} p={[0, 3.6, 4.12]} s={[2.4, 2.0, 0.12]} />
      <M m={base.stone} p={[-3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[3.95, 2.2, 4.22]} s={[0.3, 4.3, 0.16]} />
      <M m={base.stone} p={[0, 4.55, 4.26]} s={[8.4, 0.28, 0.34]} />
      <M m={base.iron} p={[0, 3.68, 4.2]} s={[3.85, 1.0, 0.05]} />
      <M m={b.storeSign} p={[0, 3.68, 4.24]} s={[3.65, 0.88, 0.04]} />
      {/* Navy-and-cream striped awning */}
      <M m={b.navyAwning} g={plane} p={[0, 2.75, 4.72]} s={[8.1, 1.05, 1]} r={[-0.95, 0, 0]} />
      <M m={b.cream} g={plane} p={[0, 2.32, 5.18]} s={[8.1, 0.24, 1]} sh={false} />
      <M m={b.aframe} p={[-2.7, 0.45, 4.75]} s={[0.6, 0.88, 0.06]} r={[-0.12, 0.25, 0]} />

      {/* ---- Midnight Workshop (x = 10..14, z = -1.5..4.0) ---- */}
      <M m={b.workFloor} g={plane} p={[12, 0, 1.2]} s={[4.2, 5.6, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={b.workWall} p={[12, 1.6, -1.5]} s={[4.2, 3.2, 0.1]} />
      <M m={b.workWall} p={[9.95, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      <M m={b.workWall} p={[14.05, 1.6, 1.25]} s={[0.1, 3.2, 5.5]} />
      {/* Midnight starry window directly behind Charles */}
      <M m={b.nightWin} g={plane} p={[11.45, 2.0, -1.43]} s={[1.15, 1.05, 1]} sh={false} rc={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[1.25, 0.06, 0.05]} sh={false} />
      <M m={base.woodD} p={[11.45, 2.0, -1.42]} s={[0.06, 1.15, 0.05]} sh={false} />
      <M m={b.peg} g={plane} p={[12.95, 1.85, -1.43]} s={[1.6, 1.0, 1]} sh={false} />
      <M m={b.pennant} p={[12.95, 2.6, -1.43]} s={[1.1, 0.45, 0.03]} sh={false} />
      {/* Workbench */}
      <group position={[11.4, 0, -1.05]}>
        <M m={base.wood} p={[0, 0.86, 0]} s={[2.3, 0.06, 0.7]} />
        {[[-1.05, -0.28], [1.05, -0.28], [-1.05, 0.28], [1.05, 0.28]].map(([x, z], i) => (
          <M key={i} m={base.woodD} p={[x, 0.42, z]} s={[0.08, 0.84, 0.08]} />
        ))}
        {/* Midnight blueprint sheets + tilted drafting board so blueprints read clearly */}
        <M m={b.blueprint} g={plane} p={[-0.2, 0.9, 0.04]} s={[0.62, 0.46, 1]} r={[-Math.PI / 2, 0, 0.08]} sh={false} />
        <M m={b.blueprint} g={plane} p={[-0.55, 0.905, -0.05]} s={[0.42, 0.32, 1]} r={[-Math.PI / 2, 0, -0.18]} sh={false} />
        <M m={base.woodD} p={[0.08, 0.98, -0.12]} s={[0.56, 0.03, 0.4]} r={[0.62, 0, 0]} />
        <M m={b.blueprint} g={plane} p={[0.08, 1.0, -0.1]} s={[0.52, 0.36, 1]} r={[-0.95, 0, 0]} sh={false} />
        {/* Warm gooseneck desk lamp */}
        <M m={base.iron} g={cyl} p={[-0.85, 0.92, -0.18]} s={[0.1, 0.04, 0.1]} />
        <M m={base.iron} g={cyl} p={[-0.85, 1.16, -0.18]} s={[0.015, 0.46, 0.015]} />
        <M m={b.navy} g={cone} p={[-0.74, 1.34, -0.14]} s={[0.24, 0.14, 0.24]} r={[0.3, 0, -0.5]} sh={false} />
        <M m={base.lamp} g={sph} p={[-0.72, 1.29, -0.12]} s={[0.05, 0.05, 0.05]} sh={false} rc={false} />
      </group>
      {/* Storage shelf right rear of workshop */}
      <group position={[13.3, 0, -1.12]}>
        {[0.1, 0.7, 1.3].map((y) => (
          <M key={y} m={base.woodD} p={[0, y, 0]} s={[1.05, 0.04, 0.5]} />
        ))}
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
  const {b, base} = d;
  // Build progress for Erector set in [build]
  const buildK = sh.name === 'sketch' ? 0.05 : sh.name === 'build' ? Math.min(1, sh.lf / 55) : 1;
  // Brannock 3-part slider animation in [three]
  const u3 = sh.name === 'three' ? sh.t : 0.7;
  const brL = sh.name === 'three' ? 0.2 + 0.6 * ease(Math.min(1, u3 * 2.2)) : 0.65;
  const brW = sh.name === 'three' ? 0.15 + 0.75 * ease(Math.max(0, Math.min(1, (u3 - 0.35) * 2.5))) : 0.65;
  const brA = sh.name === 'three' ? 0.15 + 0.75 * ease(Math.max(0, Math.min(1, (u3 - 0.62) * 2.8))) : 0.65;
  const pulse = sh.name === 'reason' && sh.t > 0.45 ? 0.5 + 0.5 * Math.sin(sh.lf * 0.45) : 0;

  return (
    <>
      <ShoeStoreSet b={b} base={base} />
      <Town tod={tod} />
      <StreetClock hours={st.clock} />
      {st.cars.map((c, i) => <Car key={i} c={c} />)}

      {/* Carpet props: Erector prototype in hook/mock/end, Ritz stick in problem */}
      {(sh.name === 'hook' || sh.name === 'mock') && <ErectorPrototype b={b} p={[0, 0.01, -4.1]} k={1} />}
      {sh.name === 'problem' && <RitzStick b={b} p={[0, 0.01, -4.15]} />}
      {sh.name === 'end' && (
        <>
          <BrannockDevice b={b} base={base} p={[0.16, 0.01, -4.1]} ry={0.18} sc={0.95} />
          <ErectorPrototype b={b} p={[-0.22, 0.01, -4.15]} ry={-0.12} sc={0.78} k={1} />
        </>
      )}

      {/* Midnight workshop bench prototype */}
      {(sh.name === 'sketch' || sh.name === 'build') && (
        <ErectorPrototype b={b} p={[12.25, 0.89, -0.98]} sc={0.85} k={buildK} />
      )}

      {/* Demo table props at [0.35, 0.755, -8.2] */}
      {(sh.name === 'turn' || sh.name === 'reason') && (
        <CarsAxleDemo b={b} base={base} p={[0.35, 0.755, -8.2]} pulse={pulse} />
      )}
      {sh.name === 'three' && (
        <BrannockDevice b={b} base={base} p={[0.35, 0.755, -8.2]} ry={0.22} sc={1.15} l={brL} w={brW} a={brA} />
      )}

      {/* Army boot crates + Brannock devices cleanly centered between officer & worker in [spread] */}
      {sh.name === 'spread' && <ArmyBootCrate b={b} base={base} p={[6.35, 0, 5.75]} />}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
