// Camera shot list & unique choreography for 07_perzy v2.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  surgLamp: [[-15.0, 1.25, -0.35], [0.34, 0.34, 0.3]],
  surgTray: [[-15.0, 0.88, 0.2], [0.46, 0.24, 0.28]],
  kilnBench: [[12.0, 1.12, -1.0], [0.38, 0.36, 0.28]],
  stallTable: [[3.4, 1.08, 18.85], [0.55, 0.35, 0.35]],
  compareTable: [[-3.0, 0.86, 19.6], [0.46, 0.32, 0.28]],
  plazaGlobe: [[0.0, 0.92, 19.5], [0.46, 0.44, 0.38]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Low-angle tight CU on suspended Schusterkugel surgical globe lamp over hospital gurney, pulling back across dark operating theatre',
    keys: [
      K(R.hook, 'prop:surgLamp', 'CU', 22, -6, 36, {sy: 0.08, push: 1.05}),
      K(T('hook', 'just'), ['youngman', 'oldman', 'nurse'], 'FS', -8, 12, 50, {move: 'pullpush', lead: 0.22, dur: 0.65, push: 1.04}),
    ],
  },
  {
    name: 'problem',
    why: 'Surgeon and nurse squint across dark shadowed surgical gurney beneath flickering filament bulb',
    keys: [
      K(R.problem, ['oldman', 'nurse'], 'FS', 8, 10, 48, {push: 1.03}),
      K(T('problem', 'squinted'), 'prop:surgTray', 'CU', -22, 26, 38, {move: 'arc', lead: 0.18, dur: 0.56, push: 1.06}),
    ],
  },
  {
    name: 'experiment',
    why: 'Brick glassblower kiln: candle lamp shines sharp caustic focus beam through water-filled globe onto dark stone slab',
    keys: [
      K(R.experiment, 'youngman', 'FS', 10, 6, 54, {push: 1.04}),
      K(T('experiment', 'water-filled'), 'prop:kilnBench', 'CU', -18, 22, 39, {move: 'pullpush', lead: 0.18, dur: 0.56, push: 1.06}),
    ],
  },
  {
    name: 'mock',
    why: 'Snowy cathedral courtyard steps: Vienna mechanics waving spoons mock grain-clouded light globe',
    keys: [
      K(R.mock, ['youngman', 'mechanic', 'banker'], 'FS', -14, 7, 46, {push: 1.04}),
      K(T('mock', '"Porridge'), ['mechanic', 'youngman'], 'MS', 14, 7, 44, {move: 'arc', lead: 0.18, dur: 0.45, track: 14, push: 1.05}),
      K(T('mock', 'Stick'), ['youngman', 'banker'], 'MS', -16, 7, 44, {move: 'pan', lead: 0.14, dur: 0.4, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Continuous 3-beat glass kiln orbit: swirling semolina snowstorm dims lamp -> pewter church model -> sealed first Vienna Snow Globe',
    keys: [
      K(R.worse, 'youngman', 'FS', 10, 6, 54, {push: 1.04}),
      K(T('worse', 'white'), 'prop:kilnBench', 'CU', -16, 22, 39, {move: 'pullpush', lead: 0.18, dur: 0.56, push: 1.06}),
      K(R.turn, 'prop:kilnBench', 'CU', -18, 22, 39, {move: 'arc', lead: 0.16, dur: 0.56, push: 1.05}),
      K(T('turn', 'pewter'), 'prop:kilnBench', 'CU', 12, 22, 39, {move: 'arc', lead: 0.16, dur: 0.58, push: 1.06}),
      K(R.build, 'prop:kilnBench', 'CU', 14, 20, 39, {move: 'arc', lead: 0.16, dur: 0.54, push: 1.04}),
      K(T('build', 'bright'), 'prop:kilnBench', 'CU', -12, 18, 38, {move: 'arc', lead: 0.16, dur: 0.62, push: 1.08}),
    ],
  },
  {
    name: 'deal',
    why: 'Golden snowy Vienna Christmas market stall: pilgrims & Emperor officer celebrate Perzy patent snow globes',
    keys: [
      K(R.deal, ['youngman', 'grandma', 'kid'], 'FS', -10, 8, 48, {push: 1.03}),
      K(T('deal', 'Emperor'), ['grandma', 'preacher', 'prop:stallTable'], 'MS', 8, 14, 50, {move: 'arc', lead: 0.18, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'spread',
    why: 'Snowy square foreground table contrasting tiny 1878 Paris storm paperweight against Perzy tall cathedral snow globe',
    keys: [
      K(R.spread, ['baker', 'youngwoman'], 'FS', 6, 8, 48, {push: 1.02}),
      K(T('spread', 'ruined'), 'prop:compareTable', 'CU', 0, 22, 44, {move: 'dolly', lead: 0.18, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'end',
    why: 'Giant Crystal Snow Globe fountain monument in falling Vienna twilight snow, pulling out to Erwin & kid',
    keys: [
      K(R.end, 'prop:plazaGlobe', 'CU', 12, 18, 39, {sy: 0.18, push: 1.04}),
      K(T('end', 'because'), ['youngman', 'kid'], 'MS', 0, 8, 48, {move: 'pullpush', lead: 0.2, dur: 0.58, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];