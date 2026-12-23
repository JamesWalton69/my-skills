// Camera shot list & continuous takes for 05_hubbell.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  plugHook: [[0.0, 0.36, -4.1], [0.36, 0.34, 0.24]],
  ceilingCord: [[0.0, 1.35, -4.1], [0.44, 0.95, 0.32]],
  pullChainProp: [[11.98, 1.65, -0.98], [0.28, 0.35, 0.26]],
  plugCutaway: [[12.15, 1.06, -0.98], [0.34, 0.24, 0.26]],
  applianceTable: [[0.35, 1.0, -8.2], [0.42, 0.26, 0.28]],
  endOutlet: [[0.0, 0.38, -4.1], [0.38, 0.34, 0.24]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on animated separable two-prong brass plug snapping into receptacle beside flatiron, pull back to cast',
    keys: [
      K(R.hook, 'prop:plugHook', 'CU', 20, 26, 38, {push: 1.05}),
      K(T('hook', 'unscrewing'), ['mechanic', 'goldman', 'woman'], 'FS', 0, 7, 46, {move: 'pullpush', lead: 0.2, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Woman & man look worried beside parlor ironing stand, arc across tangled cloth wire up to hot ceiling lamp socket',
    keys: [
      K(R.problem, ['woman', 'man'], 'FS', -8, 8, 45, {push: 1.05}),
      K(T('problem', 'climbing'), 'prop:ceilingCord', 'MS', 0, -4, 44, {move: 'arc', lead: 0.2, dur: 0.65, push: 1.05}),
    ],
  },
  {
    name: 'mess',
    why: 'Outside HUBBELL HARDWARE: shoppers recoil from trailing sparking shop cord across walkway',
    keys: [
      K(R.mess, ['shopper', 'shopper2'], 'FS', -14, -3, 50, {push: 1.04}),
      K(T('mess', 'sparks'), ['shopper', 'shopper2'], 'MS', 10, -2, 48, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'mock',
    why: 'Back inside hardware shop: merchants scoff at Hubbell separable plug blueprint easel',
    keys: [
      K(R.mock, ['mechanic', 'banker', 'oldman'], 'FS', 0, 8, 45, {push: 1.04}),
      K(T('mock', '"Twist'), ['banker', 'mechanic'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.2, dur: 0.45, track: 14, push: 1.05}),
      K(T('mock', '"Nobody'), ['oldman', 'mechanic'], 'MS', -14, 7, 46, {move: 'pan', lead: 0.15, dur: 0.42, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Outside FIVE & DIME supply counter: owner rejects Hubbell beside crate stacks of plain screw sockets',
    keys: [
      K(R.worse, ['mechanic', 'rancher'], 'FS', 12, -3, 52, {push: 1.04}),
      K(T('worse', 'extension'), ['mechanic', 'rancher'], 'MS', -8, -2, 50, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'turn',
    why: 'Continuous night workshop take: Hubbell thinks beside lathe bench -> looks up at beaded pull-chain lamp -> arcs around two-blade brass plug cutaway',
    keys: [
      K(R.turn, 'mechanic', 'FS', 10, 4, 46, {push: 1.04}),
      K(T('turn', 'pull-chain'), 'prop:pullChainProp', 'MS', -6, -6, 40, {move: 'pullpush', lead: 0.2, dur: 0.58, push: 1.06}),
      K(R.build, 'prop:plugCutaway', 'MS', -24, 22, 40, {move: 'arc', lead: 0.18, dur: 0.58, push: 1.05}),
      K(T('build', 'inside,'), 'prop:plugCutaway', 'CU', 22, 24, 36, {move: 'arc', lead: 0.18, dur: 0.72, push: 1.07}),
    ],
  },
  {
    name: 'deal',
    why: 'Inside hardware shop demo table: dealer & Hubbell beside chrome flatiron, spinning brass desk fan & two-prong caps',
    keys: [
      K(R.deal, ['mechanic', 'goldman'], 'FS', 0, 8, 46, {push: 1.05}),
      K(T('deal', 'flatirons'), 'prop:applianceTable', 'CU', 18, 28, 40, {move: 'arc', lead: 0.18, dur: 0.65, push: 1.08}),
    ],
  },
  {
    name: 'spread',
    why: 'Golden-hour sidewalk dolly: happy dealers -> thriving street -> oversized Hubbell Twin-Slot Wall Receptacle plinth',
    keys: [
      K(R.spread, ['goldman', 'woman'], 'FS', 0, 4, 50, {push: 1.0}),
      K(T('spread', 'nationwide,'), ['shopper2', 'mechanic'], 'FS', 6, 4, 48, {move: 'dolly', lead: 0.16, dur: 0.85, push: 1.04}),
      K(T('spread', 'for'), ['cop', 'man'], 'FS', -4, 3, 47, {move: 'dolly', lead: 0.22, dur: 0.85, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Callback: clean two-prong plug snapping cleanly into twin-slot receptacle, pull to Hubbell winking',
    keys: [
      K(R.end, 'prop:endOutlet', 'CU', 18, 26, 36, {push: 1.05}),
      K(T('end', 'remember'), 'mechanic', 'MS', 10, 7, 46, {move: 'pullpush', lead: 0.22, dur: 0.58, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
