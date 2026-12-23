// Camera shot list & continuous takes for 04_bowser (references/03_CAMERA_GRAMMAR.md).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  cupboardHook: [[0.0, 0.34, -4.1], [0.34, 0.36, 0.24]],
  barrelSpill: [[0.0, 0.26, -4.15], [0.34, 0.28, 0.26]],
  blueprintBed: [[11.62, 0.98, -1.14], [0.3, 0.22, 0.24]],
  marblePump: [[12.15, 1.06, -0.98], [0.34, 0.22, 0.24]],
  cupboardTable: [[0.35, 1.02, -8.2], [0.38, 0.28, 0.26]],
  endPump: [[0.0, 0.32, -4.1], [0.38, 0.34, 0.24]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on Bowser grocery-cupboard pump & glass marbles, pull back to reveal shocked grocer & shopper',
    keys: [
      K(R.hook, 'prop:cupboardHook', 'CU', 20, 28, 38, {push: 1.05}),
      K(T('hook', 'marbles'), ['mechanic', 'goldman', 'woman'], 'FS', 0, 7, 46, {move: 'pullpush', lead: 0.2, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Grocer shakes head in shop, arc down onto open kerosene barrel & spilled funnel puddle',
    keys: [
      K(R.problem, ['goldman', 'shopper'], 'FS', -8, 8, 45, {push: 1.05}),
      K(T('problem', 'open'), 'prop:barrelSpill', 'CU', 18, 34, 40, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.07}),
    ],
  },
  {
    name: 'mess',
    why: 'Outside GUMPERS GROCERY: customers lug cans down sidewalk worrying about spills',
    keys: [
      K(R.mess, ['woman', 'shopper2'], 'FS', -14, -3, 50, {push: 1.04}),
      K(T('mess', 'puddles'), ['woman', 'shopper2'], 'MS', 10, -2, 48, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'mock',
    why: 'Back inside grocery: merchants laugh at Bowser blueprint easel',
    keys: [
      K(R.mock, ['mechanic', 'banker', 'oldman'], 'FS', 0, 8, 45, {push: 1.04}),
      K(T('mock', '"A'), ['banker', 'mechanic'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.2, dur: 0.45, track: 14, push: 1.05}),
      K(T('mock', '"Keep'), ['oldman', 'mechanic'], 'MS', -14, 7, 46, {move: 'pan', lead: 0.15, dur: 0.42, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Outside FIVE & DIME store: merchant turns Bowser away with rising grocery debt',
    keys: [
      K(R.worse, ['mechanic', 'banker'], 'FS', 12, -3, 52, {push: 1.04}),
      K(T('worse', 'counter'), ['mechanic', 'banker'], 'MS', -8, -2, 50, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'turn',
    why: 'Continuous frozen dawn cellar take: Bowser ponders frozen window, reveals marble-valve blueprint, then arcs around crisp cutaway pump',
    keys: [
      K(R.turn, 'mechanic', 'FS', 10, 4, 46, {push: 1.04}),
      K(T('turn', 'well'), 'prop:blueprintBed', 'MS', -6, 22, 39, {move: 'pullpush', lead: 0.2, dur: 0.55, push: 1.06}),
      K(R.build, 'prop:marblePump', 'MS', -24, 20, 40, {move: 'arc', lead: 0.18, dur: 0.58, push: 1.05}),
      K(T('build', 'marbles'), 'prop:marblePump', 'CU', 22, 24, 36, {move: 'arc', lead: 0.18, dur: 0.72, push: 1.07}),
    ],
  },
  {
    name: 'deal',
    why: 'Back in grocery beside oak demo table: Bowser & Jake Gumper strike deal, arc onto unit #1 next to flour sacks',
    keys: [
      K(R.deal, ['mechanic', 'goldman'], 'FS', 0, 8, 46, {push: 1.05}),
      K(T('deal', 'mounted'), 'prop:cupboardTable', 'CU', 18, 28, 40, {move: 'arc', lead: 0.18, dur: 0.65, push: 1.08}),
    ],
  },
  {
    name: 'spread',
    why: 'Golden-hour curb dolly: dry grocery floors -> horseless cars -> crimson Bowser curbside pump',
    keys: [
      K(R.spread, ['goldman', 'woman'], 'FS', 0, 4, 50, {push: 1.0}),
      K(T('spread', 'cars'), ['shopper2', 'mechanic'], 'FS', 6, 4, 48, {move: 'dolly', lead: 0.16, dur: 0.85, push: 1.04}),
      K(T('spread', 'Even'), ['cop', 'man'], 'FS', -4, 3, 47, {move: 'dolly', lead: 0.22, dur: 0.85, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Callback: glass-marble Bowser pump & flour sack beside carpet, pull back to Bowser winking',
    keys: [
      K(R.end, 'prop:endPump', 'CU', 18, 26, 36, {push: 1.05}),
      K(T('end', 'started'), 'mechanic', 'MS', -10, 7, 46, {move: 'pullpush', lead: 0.22, dur: 0.58, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
