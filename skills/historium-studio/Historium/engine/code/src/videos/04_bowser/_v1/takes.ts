// Camera shot list & continuous takes for 04_bowser (references/03_CAMERA_GRAMMAR.md).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  cupboardHook: [[0.0, 0.34, -4.1], [0.34, 0.36, 0.24]],
  barrelSpill: [[0.0, 0.26, -4.15], [0.34, 0.28, 0.26]],
  marblePump: [[12.15, 1.06, -0.98], [0.34, 0.22, 0.24]],
  cupboardTable: [[0.35, 1.02, -8.2], [0.38, 0.28, 0.26]],
  endPump: [[0.0, 0.32, -4.1], [0.38, 0.34, 0.24]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on Bowser grocery-cupboard pump & glass marbles, pull back to reveal shocked grocer & shopper',
    keys: [
      K(R.hook, 'prop:cupboardHook', 'CU', 20, 28, 40, {push: 1.06}),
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
      K(R.mess, ['woman', 'shopper2'], 'FS', -14, 3, 46, {push: 1.05}),
      K(T('mess', 'puddles'), ['woman', 'shopper2'], 'MS', 12, 2, 46, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.07}),
    ],
  },
  {
    name: 'mock',
    why: 'Back inside grocery: merchants laugh at Bowser pump sketch',
    keys: [
      K(R.mock, ['mechanic', 'banker', 'oldman'], 'FS', 2, 8, 43, {push: 1.04}),
      K(T('mock', '"A'), 'arms:banker', 'MCU', 22, 6, 42, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.06}),
      K(T('mock', '"Keep'), 'arms:oldman', 'MS', -18, 6, 44, {move: 'pan', lead: 0.15, dur: 0.55, push: 1.06}),
    ],
  },
  {
    name: 'worse',
    why: 'Outside FIVE & DIME store: merchant turns Bowser away with rising grocery debt',
    keys: [
      K(R.worse, ['mechanic', 'banker'], 'FS', 12, 1, 48, {push: 1.05}),
      K(T('worse', 'counter'), ['mechanic', 'banker'], 'MS', -10, 1, 48, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.08}),
    ],
  },
  {
    name: 'turn',
    why: 'Continuous frozen dawn cellar take: Bowser ponders winter well, then swings onto animated glass-marble piston cutaway',
    keys: [
      K(R.turn, 'mechanic', 'MCU', 10, 8, 44, {push: 1.05}),
      K(T('turn', 'well'), 'prop:marblePump', 'MS', 14, 26, 38, {move: 'pullpush', lead: 0.2, dur: 0.72, push: 1.07}),
      K(T('build', 'marbles'), 'prop:marblePump', 'CU', -10, 28, 38, {move: 'arc', lead: 0.18, dur: 0.7, push: 1.08}),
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
      K(R.spread, ['goldman', 'woman'], 'FS', 0, 10, 51, {push: 1.0}),
      K(T('spread', 'cars'), ['shopper2', 'mechanic'], 'FS', 8, 6, 48, {move: 'dolly', lead: 0.14, dur: 0.65, push: 1.04}),
      K(T('spread', 'Even'), ['cop', 'man'], 'FS', -6, 7, 46, {move: 'dolly', lead: 0.22, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Callback: glass-marble Bowser pump & flour sack beside carpet, pull back to Bowser winking',
    keys: [
      K(R.end, 'prop:endPump', 'CU', 20, 28, 40, {push: 1.06}),
      K(T('end', 'started'), 'mechanic', 'MS', -10, 7, 46, {move: 'pullpush', lead: 0.22, dur: 0.58, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
