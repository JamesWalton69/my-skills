// Fast-paced v2 camera choreography for 14_canary_box (every beat/cut <= 2.4s!).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  mineCanary: [[-15.0, 1.18, -0.9], [0.56, 0.56, 0.44]],
  mineTank: [[-15.0, 1.46, -0.9], [0.42, 0.24, 0.28]],
  labCanary: [[12.1, 1.16, -1.0], [0.56, 0.56, 0.44]],
  labTank: [[12.1, 1.45, -1.0], [0.42, 0.24, 0.28]],
  pitPlinth: [[0.0, 1.05, 18.35], [1.45, 0.56, 0.65]],
  pitCanary: [[0.42, 1.16, 18.35], [0.56, 0.56, 0.44]],
};

export const TAKES: Take[] = [
  {
    name: 'mystery',
    why: 'Tight CU on sealed brass-and-glass canary box, pull out to miners peering in dark shaft (<=1.9s each)',
    keys: [
      K(R.mystery, 'prop:mineCanary', 'CU', 12, 18, 38, {sy: 0.08, push: 1.06}),
      K(T('mystery', 'inside'), ['mechanic', 'prop:mineCanary', 'man'], 'FS', -6, 8, 46, {move: 'pullpush', lead: 0.2, dur: 0.48, push: 1.05}),
    ],
  },
  {
    name: 'danger',
    why: 'CO threat buildup: medium shot miners coughing -> tight CU bird in green mist -> reaction',
    keys: [
      K(R.danger, ['mechanic', 'man'], 'FS', 0, 8, 48, {push: 1.04}),
      K(T('danger', 'carbon'), 'prop:mineCanary', 'CU', -10, 18, 40, {move: 'arc', sy: 0.08, lead: 0.14, dur: 0.45, push: 1.06}),
      K(T('danger', 'unconscious'), ['mechanic', 'prop:mineCanary'], 'MS', 8, 7, 45, {move: 'pan', lead: 0.14, dur: 0.42, push: 1.05}),
    ],
  },
  {
    name: 'science',
    why: 'Fast rhythm: perched canary CU -> miner reacts -> swaying bird warning',
    keys: [
      K(R.science, 'prop:mineCanary', 'CU', 16, 16, 38, {sy: 0.06, push: 1.07}),
      K(T('science', 'faster,'), ['mechanic', 'man'], 'MS', -8, 7, 46, {move: 'pan', lead: 0.12, dur: 0.4, push: 1.04}),
      K(T('science', 'before'), 'prop:mineCanary', 'CU', -14, 20, 38, {move: 'arc', sy: 0.08, lead: 0.14, dur: 0.42, push: 1.07}),
    ],
  },
  {
    name: 'twist',
    why: 'Cut to 1896 Oxford Lab: skeptic vs Haldane revelation on brass box',
    keys: [
      K(R.twist, ['goldman', 'banker', 'prop:labCanary'], 'FS', 4, 8, 50, {push: 1.03}),
      K(T('twist', 'below,'), ['goldman', 'banker'], 'FS', 0, 8, 48, {move: 'dolly', lead: 0.14, dur: 0.45, push: 1.05}),
      K(T('twist', 'Haldane'), ['goldman', 'prop:labCanary'], 'MS', -8, 7, 48, {move: 'arc', lead: 0.14, dur: 0.42, push: 1.06}),
    ],
  },
  {
    name: 'design',
    why: 'Oxford workbench blueprint inspection -> crisp glass window detail CU -> proud Haldane',
    keys: [
      K(R.design, ['goldman', 'prop:labCanary'], 'FS', -4, 9, 46, {push: 1.05}),
      K(T('design', 'crystal'), 'prop:labCanary', 'CU', 10, 18, 38, {move: 'pullpush', sy: 0.06, lead: 0.14, dur: 0.45, push: 1.06}),
      K(T('design', 'oak'), ['goldman', 'prop:labCanary'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.14, dur: 0.4, push: 1.05}),
    ],
  },
  {
    name: 'tank',
    why: 'Hero macro shot onto tiny top brass medical oxygen tank + curious student reaction',
    keys: [
      K(R.tank, 'prop:labTank', 'CU', -6, 16, 36, {sy: 0.04, push: 1.07}),
      K(T('tank', 'cylinder'), ['goldman', 'prop:labTank', 'youngman'], 'FS', 4, 8, 48, {move: 'pullpush', lead: 0.16, dur: 0.48, push: 1.05}),
    ],
  },
  {
    name: 'valve',
    why: 'Back underground: tipping canary -> slamming glass hatch shut',
    keys: [
      K(R.valve, 'prop:mineCanary', 'CU', 14, 18, 38, {sy: 0.08, push: 1.06}),
      K(T('valve', 'slammed'), ['mechanic', 'prop:mineCanary', 'man'], 'FS', -4, 8, 46, {move: 'pan', lead: 0.14, dur: 0.44, push: 1.06}),
    ],
  },
  {
    name: 'revive',
    why: 'Twist valve opening O2 burst -> jubilant miners cheering as bird hops upright',
    keys: [
      K(R.revive, 'prop:mineTank', 'CU', 8, 16, 36, {sy: 0.06, push: 1.08}),
      K(T('revive', 'dizzy'), ['mechanic', 'prop:mineCanary', 'man'], 'FS', 0, 8, 48, {move: 'pullpush', lead: 0.16, dur: 0.45, push: 1.06}),
    ],
  },
  {
    name: 'escape',
    why: 'Outdoor 1986 Pithead Plaza: golden sunlight, digital meter vs brass box, crewmen celebrate',
    keys: [
      K(R.escape, ['mechanic', 'prop:pitPlinth', 'cop'], 'FS', 0, 7, 50, {push: 1.03}),
      K(T('escape', 'trapped'), 'prop:pitPlinth', 'CU', -8, 16, 40, {move: 'arc', sy: 0.08, lead: 0.14, dur: 0.45, push: 1.06}),
      K(T('escape', 'surface'), ['mechanic', 'prop:pitCanary', 'cop'], 'FS', 6, 7, 46, {move: 'pullpush', lead: 0.16, dur: 0.45, push: 1.05}),
    ],
  },
  {
    name: 'kicker',
    why: 'Final close callback on brass canary lifesaver + winking host',
    keys: [
      K(R.kicker, 'prop:pitCanary', 'CU', 10, 18, 38, {sy: 0.08, push: 1.06}),
      K(T('kicker', 'with'), ['goldman', 'prop:pitCanary', 'kid'], 'FS', 0, 8, 46, {move: 'pullpush', lead: 0.16, dur: 0.45, push: 1.05}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
