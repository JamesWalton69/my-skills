// Camera shot list & continuous takes for 03_upjohn (references/03_CAMERA_GRAMMAR.md).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  pineHook: [[0.0, 0.14, -4.1], [0.34, 0.16, 0.24]],
  hardPillsFloor: [[0.0, 0.12, -4.15], [0.30, 0.14, 0.20]],
  pillDrum: [[12.15, 0.98, -0.98], [0.34, 0.20, 0.26]],
  boardDemo: [[0.35, 0.92, -8.2], [0.38, 0.18, 0.28]],
  endBoard: [[0.0, 0.14, -4.1], [0.38, 0.16, 0.24]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on the pine board & mallet, whip pull back to show doctors gaping',
    keys: [
      K(R.hook, 'prop:pineHook', 'CU', 22, 36, 40, {push: 1.04}),
      K(T('hook', 'hit'), ['magee', 'banker', 'oldman'], 'FS', 0, 7, 46, {move: 'pullpush', lead: 0.2, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Banker druggist vs worried shopper, arc down onto rock-hard marble pills',
    keys: [
      K(R.problem, ['banker', 'shopper'], 'FS', -8, 8, 45, {push: 1.05}),
      K(T('problem', 'rock-hard'), 'prop:hardPillsFloor', 'CU', 18, 38, 38, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.08}),
    ],
  },
  {
    name: 'pain',
    why: 'Outside UPJOHN PHARMACY: tired patients walk forward clutching stomachs',
    keys: [
      K(R.pain, ['woman', 'shopper2'], 'FS', -14, 3, 46, {push: 1.05}),
      K(T('pain', 'without'), ['woman', 'shopper2'], 'MS', 12, 2, 46, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.07}),
    ],
  },
  {
    name: 'mock',
    why: 'Pharmacy interior: druggists bark and laugh at Doctor Upjohn',
    keys: [
      K(R.mock, ['magee', 'banker', 'oldman'], 'FS', 2, 8, 43, {push: 1.04}),
      K(T('mock', '"Hard'), 'arms:banker', 'MCU', 22, 6, 42, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.06}),
      K(T('mock', '"Don\'t'), 'arms:oldman', 'MS', -18, 6, 44, {move: 'pan', lead: 0.15, dur: 0.55, push: 1.06}),
    ],
  },
  {
    name: 'worse',
    why: 'Outside rival DRUG STORE: ledger shut on country doctor',
    keys: [
      K(R.worse, ['magee', 'banker'], 'FS', 12, 1, 48, {push: 1.05}),
      K(T('worse', 'ledgers'), ['magee', 'banker'], 'MS', -10, 1, 48, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.08}),
    ],
  },
  {
    name: 'turn',
    why: 'Continuous midnight workshop take: Upjohn ponders, then pans onto the rotating pill drum for ~7.5s',
    keys: [
      K(R.turn, 'magee', 'MCU', 10, 8, 44, {push: 1.05}),
      K(T('turn', 'drum'), 'prop:pillDrum', 'MS', 14, 28, 38, {move: 'pullpush', lead: 0.18, dur: 0.72, push: 1.08}),
      K(T('build', 'layers'), 'prop:pillDrum', 'CU', -10, 30, 38, {move: 'arc', lead: 0.18, dur: 0.75, push: 1.08}),
    ],
  },
  {
    name: 'demo',
    why: 'Continuous apothecary bench demonstration: wide board view -> hammer swings on rival pill -> thumb crushes Upjohn pill',
    keys: [
      K(R.demo, 'prop:boardDemo', 'MS', -20, 30, 40, {push: 1.05}),
      K(T('crush', 'hammer.'), 'prop:boardDemo', 'CU', 16, 36, 38, {move: 'arc', lead: 0.18, dur: 0.6, push: 1.07}),
      K(T('crush', "Upjohn's"), 'prop:boardDemo', 'CU', -18, 34, 36, {move: 'arc', lead: 0.18, dur: 0.6, push: 1.09}),
    ],
  },
  {
    name: 'spread',
    why: 'Golden-hour sidewalk dolly: clinics -> city drugstores -> thumb-seal pill crates',
    keys: [
      K(R.spread, ['magee', 'nurse'], 'FS', 0, 10, 51, {push: 1.0}),
      K(T('spread', 'drugstores'), ['oldman', 'woman'], 'FS', 8, 6, 48, {move: 'dolly', lead: 0.14, dur: 0.65, push: 1.04}),
      K(T('spread', 'Soon'), ['banker', 'shopper2'], 'FS', -6, 7, 46, {move: 'dolly', lead: 0.22, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Callback: pine board + Upjohn seal bottle on pharmacy carpet, pull back to Upjohn tipping hat/winking',
    keys: [
      K(R.end, 'prop:endBoard', 'CU', 22, 38, 38, {push: 1.06}),
      K(T('end', 'started'), 'magee', 'MS', -10, 7, 46, {move: 'pullpush', lead: 0.22, dur: 0.58, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];

export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
