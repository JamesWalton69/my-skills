// Camera shot list & continuous takes for 12_james v2 (Navy Steel Deck, Beechwood Attic, Art-Deco Gimbels Rotunda).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  navySpring: [[0.0, 0.98, 17.95], [0.76, 0.36, 0.32]],
  atticBench: [[12.0, 0.92, -1.0], [0.64, 0.34, 0.30]],
  rotundaStand: [[-15.0, 1.04, -1.35], [0.82, 0.38, 0.34]],
  antennaTree: [[0.0, 1.16, 17.95], [0.80, 0.44, 0.32]],
  grandStairs: [[-15.0, 1.06, -1.35], [0.86, 0.40, 0.34]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on steel Navy coil stepping across warship plates, pull out to surprised crew on riveted steel deck',
    keys: [
      K(R.hook, 'prop:navySpring', 'CU', 12, 22, 41, {sy: 0.22, push: 1.05}),
      K(T('hook', 'सबसे'), ['cop', 'magee'], 'FS', 0, 8, 49, {move: 'pullpush', lead: 0.2, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Pitching 1943 warship hull deck swaying gyroscope instrument bench left and right',
    keys: [
      K(R.problem, ['magee', 'mechanic'], 'FS', 0, 8, 49, {push: 1.04}),
      K(T('problem', 'हिलते'), 'prop:navySpring', 'CU', 8, 20, 42, {move: 'arc', sy: 0.2, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'idea',
    why: 'Continuous Clifton Heights beechwood attic workbench: Slinky drops off shelf walking down plank -> 80-ft ribbon wire wound into 2-inch spiral',
    keys: [
      K(R.idea, ['youngman', 'prop:atticBench'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('idea', 'तख्ते'), 'prop:atticBench', 'CU', -6, 20, 42, {move: 'pullpush', sy: 0.2, lead: 0.16, dur: 0.58, push: 1.06}),
      K(R.build1, 'prop:atticBench', 'CU', 8, 20, 42, {move: 'arc', sy: 0.2, lead: 0.16, dur: 0.58, push: 1.05}),
      K(T('build1', 'स्पायरल'), 'prop:atticBench', 'CU', -4, 18, 42, {move: 'arc', sy: 0.2, lead: 0.16, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'mock',
    why: 'Gimbels Art-Deco showroom: buyers scoff at $500 loan plain steel coiled wire',
    keys: [
      K(R.mock, ['youngman', 'banker'], 'FS', 0, 7, 49, {push: 1.03}),
      K(T('mock', 'हंसने'), ['banker', 'youngman'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.18, dur: 0.45, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Philadelphia store boxes ignored until inclined ramp board transforms display',
    keys: [
      K(R.worse, ['shopper', 'woman'], 'FS', 0, 7, 49, {push: 1.03}),
      K(T('worse', 'ढलान'), 'prop:rotundaStand', 'CU', 8, 20, 42, {move: 'arc', sy: 0.2, lead: 0.18, dur: 0.58, push: 1.07}),
    ],
  },
  {
    name: 'turn',
    why: '1945 Gimbels Christmas Rotunda ramp: all 400 Slinkys sold out within two hours',
    keys: [
      K(R.turn, ['woman', 'kid', 'shopper2'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('turn', 'बिक'), 'prop:rotundaStand', 'CU', 0, 18, 43, {move: 'pullpush', sy: 0.2, lead: 0.18, dur: 0.6, push: 1.07}),
    ],
  },
  {
    name: 'deal',
    why: 'Betty James 1963 living room CRT TV campaign saving the toy company',
    keys: [
      K(R.deal, ['youngwoman', 'kid'], 'FS', 0, 7, 49, {push: 1.04}),
      K(T('deal', 'टीवी'), 'prop:rotundaStand', 'CU', -6, 18, 42, {move: 'arc', sy: 0.2, lead: 0.16, dur: 0.6, push: 1.07}),
    ],
  },
  {
    name: 'spread',
    why: 'Vietnam soldiers tossing silver coils high into jungle canopy as radio antennas -> 250 million sold',
    keys: [
      K(R.spread, ['cop', 'rancher'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('spread', 'एंटीना'), 'prop:antennaTree', 'CU', 8, 16, 44, {move: 'arc', sy: 0.24, lead: 0.18, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: '4-tier crimson velvet staircase with walking silver coil -> pull back to Betty & Richard beside tree',
    keys: [
      K(R.end, 'prop:grandStairs', 'CU', 8, 18, 43, {sy: 0.22, push: 1.05}),
      K(T('end', 'बेटी'), ['youngwoman', 'youngman'], 'FS', 0, 8, 50, {move: 'pullpush', lead: 0.2, dur: 0.56, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
