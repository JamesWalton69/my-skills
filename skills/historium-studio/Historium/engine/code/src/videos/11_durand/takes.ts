// Camera shot list & continuous takes for 11_durand v2 (Napoleonic Camp, Stone Forge, Corner Deli).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  campStump: [[0.0, 0.96, 17.95], [0.68, 0.34, 0.30]],
  scaleArm: [[0.0, 1.02, 17.95], [0.82, 0.38, 0.30]],
  forgeBench: [[12.0, 0.92, -1.0], [0.62, 0.32, 0.28]],
  deliCounter: [[-15.0, 1.02, -1.35], [0.78, 0.36, 0.32]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on thick iron tin & banging hammer/chisel in Napoleonic camp, pull out to puzzled soldier & smith',
    keys: [
      K(R.hook, 'prop:campStump', 'CU', 12, 22, 41, {sy: 0.22, push: 1.05}),
      K(T('hook', 'नहीं'), ['mechanic', 'rancher'], 'FS', 0, 8, 49, {move: 'pullpush', lead: 0.2, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'French army supply tents: Durand hands patented iron container to quartermaster',
    keys: [
      K(R.problem, ['goldman', 'banker'], 'FS', 0, 8, 49, {push: 1.04}),
      K(T('problem', 'पेटेंट'), 'prop:campStump', 'CU', 8, 20, 42, {move: 'arc', sy: 0.2, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'idea',
    why: 'Camp brass scale: heavy wrought-iron can tips balance arm lower than meat inside',
    keys: [
      K(R.idea, ['goldman', 'preacher'], 'FS', 0, 8, 49, {push: 1.04}),
      K(T('idea', 'मांस'), 'prop:scaleArm', 'CU', 0, 18, 43, {move: 'pullpush', sy: 0.2, lead: 0.16, dur: 0.58, push: 1.07}),
    ],
  },
  {
    name: 'build1',
    why: 'Ash-stone blacksmith forge: six heavy hand-soldered iron cans beside tired smith',
    keys: [
      K(R.build1, ['mechanic', 'prop:forgeBench'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('build1', 'ताकत'), 'prop:forgeBench', 'CU', -6, 20, 42, {move: 'arc', sy: 0.2, lead: 0.16, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'mock',
    why: '1858 brick deli counter: printed tin label orders buyers to chisel & hammer top open',
    keys: [
      K(R.mock, ['woman', 'shopper'], 'FS', 0, 7, 49, {push: 1.03}),
      K(T('mock', 'छेनी'), 'prop:deliCounter', 'CU', 8, 20, 42, {move: 'arc', sy: 0.2, lead: 0.16, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'worse',
    why: 'Crowded 1840s steel tins sporting dangerously jagged sharp rims',
    keys: [
      K(R.worse, ['woman', 'shopper2'], 'FS', 0, 7, 49, {push: 1.03}),
      K(T('worse', 'नुकीले'), 'prop:deliCounter', 'CU', -8, 20, 41, {move: 'arc', sy: 0.2, lead: 0.18, dur: 0.58, push: 1.07}),
    ],
  },
  {
    name: 'turn',
    why: 'Inside stone forge spotlight: 1858 Ezra Warner curved hooked blade & rim guard cleanly rings lid',
    keys: [
      K(R.turn, ['man', 'prop:forgeBench'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('turn', 'ब्लेड'), 'prop:forgeBench', 'CU', 4, 20, 42, {move: 'pullpush', sy: 0.2, lead: 0.16, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'deal',
    why: 'Corner brick deli: smiling baker opens cans neatly behind counter for waiting families',
    keys: [
      K(R.deal, ['baker', 'woman', 'kid'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('deal', 'काट'), 'prop:deliCounter', 'CU', 6, 18, 43, {move: 'arc', sy: 0.2, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'spread',
    why: '1870 rotating wheel cutter beside 1925 Bunker dual serrated crank on deli counter',
    keys: [
      K(R.spread, ['teacher', 'mechanic'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('spread', 'क्रैंक'), 'prop:deliCounter', 'CU', -6, 18, 43, {move: 'arc', sy: 0.2, lead: 0.16, dur: 0.6, push: 1.07}),
    ],
  },
  {
    name: 'end',
    why: 'Counter closing diptych: rough chisel vs gleaming 1925 smooth crank, pull back to winking baker',
    keys: [
      K(R.end, 'prop:deliCounter', 'CU', 8, 18, 43, {sy: 0.22, push: 1.05}),
      K(T('end', 'पचास'), ['baker', 'prop:deliCounter'], 'FS', 6, 8, 49, {move: 'pullpush', lead: 0.2, dur: 0.56, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
