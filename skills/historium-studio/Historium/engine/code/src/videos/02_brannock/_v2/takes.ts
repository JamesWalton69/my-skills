// Camera shot list & continuous takes for 02_brannock (references/03_CAMERA_GRAMMAR.md).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  protoFloor: [[0.0, 0.14, -4.1], [0.30, 0.14, 0.22]],
  ritz: [[0.0, 0.12, -4.15], [0.30, 0.14, 0.18]],
  sketchDesk: [[11.6, 0.98, -1.0], [0.34, 0.14, 0.24]],
  erectorBench: [[12.25, 0.98, -0.98], [0.30, 0.16, 0.22]],
  carsDemo: [[0.35, 0.94, -8.2], [0.38, 0.22, 0.30]],
  brannockHero: [[0.35, 0.88, -8.2], [0.28, 0.14, 0.34]],
  endPlates: [[-0.02, 0.14, -4.12], [0.38, 0.14, 0.24]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on the toy prototype on the carpet, pull back to show clerks laughing at Charles',
    keys: [
      K(R.hook, 'prop:protoFloor', 'CU', 24, 38, 38, {push: 1.08}),
      K(T('hook', 'veteran'), ['oldman', 'youngman', 'shopper2'], 'FS', 0, 7, 45, {move: 'pullpush', lead: 0.25, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Cut inside shop: older clerk presents the plain wooden stick next to shopper',
    keys: [
      K(R.problem, ['oldman', 'woman'], 'FS', -8, 8, 45, {push: 1.06}),
      K(T('problem', 'wooden'), 'prop:ritz', 'CU', 20, 38, 38, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.08}),
    ],
  },
  {
    name: 'pinch',
    why: 'Cut outside PARK-BRANNOCK SHOES: happy shoppers step out then limp with pinched toes',
    keys: [
      K(R.pinch, ['woman', 'shopper'], 'FS', -14, 3, 46, {push: 1.05}),
      K(T('pinch', 'limping'), ['woman', 'shopper'], 'MS', 12, 2, 46, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.07}),
    ],
  },
  {
    name: 'sketch',
    why: 'Continuous midnight workshop take: Charles sketches under starry window, eureka, then bolts Erector prototype',
    keys: [
      K(R.sketch, 'youngman', 'MS', 8, 10, 46, {push: 1.06}),
      K(T('sketch', 'midnight'), 'arms:youngman', 'MCU', 14, 8, 44, {move: 'arc', lead: 0.2, dur: 0.75, push: 1.07}),
      K(T('build', 'bolted'), 'prop:erectorBench', 'MS', 14, 28, 40, {move: 'pullpush', lead: 0.25, dur: 0.75, push: 1.1}),
    ],
  },
  {
    name: 'mock',
    why: 'Cut back to shoe store: clerks stare and scoff at the Erector contraption',
    keys: [
      K(R.mock, ['oldman', 'youngman', 'shopper2'], 'FS', 6, 8, 44, {push: 1.05}),
      K(T('mock', 'stick'), 'arms:oldman', 'MCU', 22, 6, 42, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.06}),
      K(T('mock', 'Take'), 'arms:shopper2', 'MS', -16, 6, 44, {move: 'pan', lead: 0.15, dur: 0.45, push: 1.06}),
    ],
  },
  {
    name: 'worse',
    why: 'Cut outside rival SHOES storefront: rival shopkeeper slams down Charles',
    keys: [
      K(R.worse, ['youngman', 'banker'], 'FS', 12, 1, 48, {push: 1.05}),
      K(T('worse', 'slammed'), ['youngman', 'banker'], 'MS', -10, 1, 48, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.08}),
    ],
  },
  {
    name: 'turn',
    why: 'Continuous demo table take: Charles unobstructed beside table, then two-tier car axle analogy',
    keys: [
      K(R.turn, 'youngman', 'MCU', 12, 6, 42, {push: 1.06}),
      K(T('reason', 'Two'), 'prop:carsDemo', 'MS', 4, 24, 40, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.05}),
      K(T('reason', 'axles'), 'prop:carsDemo', 'CU', -6, 26, 38, {move: 'arc', lead: 0.2, dur: 0.65, push: 1.08}),
    ],
  },
  {
    name: 'three',
    why: 'Hero close-up on the Brannock Device locking in length, width, and arch',
    keys: [
      K(R.three, 'prop:brannockHero', 'MS', -24, 34, 38, {push: 1.06}),
      K(T('three', 'three'), 'prop:brannockHero', 'CU', 20, 38, 36, {move: 'arc', lead: 0.2, dur: 0.65, push: 1.1}),
    ],
  },
  {
    name: 'spread',
    why: 'Continuous golden-hour dolly down sidewalk: family store -> rival shop -> US Army boots',
    keys: [
      K(R.spread, ['youngman', 'woman'], 'FS', 0, 10, 44, {push: 1.02}),
      K(T('spread', 'rival'), ['banker', 'shopper2'], 'FS', 8, 6, 44, {move: 'dolly', lead: 0.25, dur: 0.65, push: 1.05}),
      K(T('spread', 'Army'), ['cop', 'man'], 'FS', -6, 7, 46, {move: 'dolly', lead: 0.25, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Callback: Brannock Device beside Erector set on the carpet, pull up to Charles winking',
    keys: [
      K(R.end, 'prop:endPlates', 'CU', 22, 38, 38, {push: 1.06}),
      K(T('end', 'started'), 'arms:youngman', 'MS', -10, 6, 42, {move: 'pullpush', lead: 0.25, dur: 0.65, push: 1.08}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
