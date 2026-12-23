// Camera shot list & continuous takes for 09_sadow v2 (Concourse/Macy's, Aruba Tarmac, Brooklyn Maker Loft).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  hookLuggage: [[-15.0, 0.88, -1.35], [0.48, 0.34, 0.30]],
  arubaCrate: [[1.65, 0.72, 19.65], [0.68, 0.42, 0.34]],
  makerBench: [[12.0, 1.02, -1.0], [0.56, 0.28, 0.28]],
  floorSuitcase: [[-15.0, 0.28, 0.75], [0.45, 0.25, 0.28]],
  tipSuitcase: [[-14.8, 0.32, 0.8], [0.54, 0.28, 0.32]],
  macysRack: [[-15.0, 1.15, -1.35], [0.95, 0.45, 0.36]],
  rollaboardPlinth: [[0.0, 0.94, 17.9], [0.56, 0.44, 0.34]],
  endPlinth: [[0.0, 0.90, 17.9], [0.82, 0.36, 0.34]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on upturned brown suitcase with 4 shiny brass furniture wheels, pull back to executive throwing Bernard out',
    keys: [
      K(R.hook, 'prop:hookLuggage', 'CU', 14, 20, 41, {sy: 0.24, push: 1.05}),
      K(T('hook', 'bottom'), ['goldman', 'banker'], 'FS', 0, 7, 48, {move: 'pullpush', lead: 0.2, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Long terrazzo terminal concourse: straining travelers lugging brick-heavy bags until wrists cramp',
    keys: [
      K(R.problem, ['man', 'woman', 'shopper'], 'FS', -8, 6, 50, {push: 1.03}),
      K(T('problem', 'ached'), ['woman', 'shopper'], 'MS', 14, 7, 45, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.06}),
    ],
  },
  {
    name: 'idea',
    why: 'Sunny 1970 Aruba airport apron beside parked jet: Bernard spots tall Pan-Am cargo crate gliding effortlessly on casters',
    keys: [
      K(R.idea, ['goldman', 'mechanic'], 'FS', -6, 7, 50, {push: 1.04}),
      K(T('idea', 'gliding'), ['mechanic', 'prop:arubaCrate'], 'MS', 6, 12, 49, {move: 'arc', sy: 0.14, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'build1',
    why: 'Brooklyn concrete trunk loft spotlight: wardrobe trunk casters transferred under leather suitcase with braided pull leash',
    keys: [
      K(R.build1, ['goldman', 'prop:makerBench'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('build1', 'casters'), 'prop:makerBench', 'CU', -8, 22, 39, {move: 'pullpush', sy: 0.16, lead: 0.16, dur: 0.6, push: 1.07}),
    ],
  },
  {
    name: 'mock',
    why: 'Fifth Avenue buyers mock flat wheeled suitcase on sight as unmanly',
    keys: [
      K(R.mock, ['goldman', 'banker', 'preacher'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('mock', '"No'), ['banker', 'goldman'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.18, dur: 0.45, track: 14, push: 1.05}),
      K(T('mock', 'Carrying'), ['preacher', 'goldman'], 'MS', -14, 7, 48, {move: 'pan', lead: 0.14, dur: 0.42, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Busy store corner: leashed four-wheel flat suitcase whips around yellow bollard and tips sideways',
    keys: [
      K(R.worse, ['goldman', 'prop:tipSuitcase', 'shopper2'], 'FS', 6, 8, 50, {push: 1.03}),
      K(T('worse', 'tipped'), 'prop:tipSuitcase', 'CU', 14, 24, 38, {move: 'arc', sy: 0.16, lead: 0.18, dur: 0.56, push: 1.07}),
    ],
  },
  {
    name: 'turn',
    why: 'Macys Herald Square showroom: Bernard sells skeptical manager on "The Luggage That Glides" rack',
    keys: [
      K(R.turn, ['goldman', 'teacher'], 'FS', -6, 7, 50, {push: 1.04}),
      K(T('turn', '"The'), 'prop:macysRack', 'CU', 0, 14, 46, {move: 'pullpush', sy: 0.16, lead: 0.16, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'deal',
    why: 'Macys display shelf cleared out fast by shoppers as US Patent 3,653,474 sparkles above',
    keys: [
      K(R.deal, ['woman', 'kid', 'shopper'], 'FS', 0, 7, 50, {push: 1.03}),
      K(T('deal', 'patent.'), 'prop:macysRack', 'CU', 0, 15, 44, {move: 'arc', sy: 0.18, lead: 0.18, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'spread',
    why: 'Pilot Robert Plath stands case upright on two rear wheels with pull handle rising on airport apron',
    keys: [
      K(R.spread, ['cop', 'prop:rollaboardPlinth'], 'FS', -6, 7, 48, {push: 1.04}),
      K(T('spread', 'Rollaboard.'), 'prop:rollaboardPlinth', 'CU', 8, 16, 45, {move: 'arc', sy: 0.28, lead: 0.18, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Airport tarmac closing diptych: 1970 brass caster case beside gliding 1987 Rollaboard, pull back to Bernard winking',
    keys: [
      K(R.end, 'prop:endPlinth', 'CU', 10, 20, 39, {sy: 0.18, push: 1.05}),
      K(T('end', 'casters'), ['goldman', 'prop:endPlinth'], 'FS', 6, 7, 48, {move: 'pullpush', lead: 0.2, dur: 0.56, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
