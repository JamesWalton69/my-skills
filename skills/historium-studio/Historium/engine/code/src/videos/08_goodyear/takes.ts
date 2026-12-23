// Camera shot list & continuous takes for 08_goodyear v2 (bespoke framing across all 3 zones).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  stoveHero: [[-15.0, 1.06, -0.8], [0.46, 0.34, 0.32]],
  bootsSlab: [[0.0, 0.96, 18.6], [0.95, 0.32, 0.36]],
  mailWagon: [[0.0, 0.96, 18.5], [0.90, 0.34, 0.36]],
  kettleBench: [[12.08, 1.04, -1.0], [0.58, 0.28, 0.28]],
  medalBench: [[12.22, 1.02, -1.0], [0.48, 0.28, 0.26]],
  endDiptych: [[0.0, 0.90, 19.1], [0.80, 0.34, 0.32]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on melting sulfur-sap blob sizzling on glowing iron stove plate, pull out to Goodyear and mocking Woburn loafers',
    keys: [
      K(R.hook, 'prop:stoveHero', 'CU', 18, 22, 38, {sy: 0.16, push: 1.05}),
      K(T('hook', 'laughed'), ['magee', 'rancher', 'oldman'], 'FS', 0, 7, 48, {move: 'pullpush', lead: 0.2, dur: 0.65, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: 'Winter frozen brick boot vs July summer melting glue contrast plinth between buyers',
    keys: [
      K(R.problem, ['shopper2', 'mechanic'], 'FS', 0, 8, 48, {push: 1.04}),
      K(T('problem', 'melted'), 'prop:bootsSlab', 'CU', 8, 24, 39, {move: 'arc', sy: 0.16, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'mess',
    why: 'Muddy Boston Post Office road: wooden mail wagon oozing dissolved brown U.S. Mail bags between clerk and Goodyear',
    keys: [
      K(R.mess, ['banker', 'magee'], 'FS', 2, 6, 50, {push: 1.03}),
      K(T('mess', 'dripping'), 'prop:mailWagon', 'CU', 12, 20, 40, {move: 'arc', sy: 0.16, lead: 0.18, dur: 0.56, push: 1.07}),
    ],
  },
  {
    name: 'mock',
    why: 'Inside Woburn pine general store: jeering locals heckle Charles beside potbellied stove and debtor bars',
    keys: [
      K(R.mock, ['magee', 'rancher', 'oldman'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('mock', '"Toss'), ['rancher', 'magee'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.18, dur: 0.45, track: 14, push: 1.05}),
      K(T('mock', '"Feed'), ['oldman', 'magee'], 'MS', -14, 7, 48, {move: 'pan', lead: 0.14, dur: 0.4, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Continuous Woburn potbellied stove shot: Charles waving both hands beside stove loses sap lump onto blazing stove plate -> bouncing rubber edge',
    keys: [
      K(R.worse, ['magee', 'prop:stoveHero'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('worse', 'blazing'), 'prop:stoveHero', 'CU', -14, 22, 38, {move: 'pullpush', sy: 0.16, lead: 0.18, dur: 0.56, push: 1.06}),
      K(R.turn, 'prop:stoveHero', 'CU', -18, 22, 37, {move: 'arc', sy: 0.16, lead: 0.16, dur: 0.56, push: 1.05}),
      K(T('turn', 'bounce'), 'prop:stoveHero', 'CU', 16, 22, 36, {move: 'arc', sy: 0.16, lead: 0.16, dur: 0.6, push: 1.07}),
    ],
  },
  {
    name: 'build',
    why: 'Poverty kitchen bench: steaming copper teakettles pressure-steaming rubber beside Patent 3633 plaque',
    keys: [
      K(R.build, ['magee', 'prop:kettleBench'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('build', 'winning'), 'prop:kettleBench', 'CU', -4, 20, 42, {move: 'pullpush', sy: 0.16, lead: 0.16, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'deal',
    why: 'Mahogany courtroom & Paris Exposition velvet podium: copycat barons defeated as Napoleon III medal gleams',
    keys: [
      K(R.deal, ['magee', 'banker', 'goldman'], 'FS', 0, 8, 48, {push: 1.04}),
      K(T('deal', 'Napoleon'), 'prop:medalBench', 'CU', 6, 18, 40, {move: 'arc', sy: 0.16, lead: 0.18, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'spread',
    why: '1898 wet asphalt factory yard: waterproof coats, boots, belts & tires beside $200k debt plaque',
    keys: [
      K(R.spread, ['woman', 'kid'], 'FS', 0, 5, 50, {push: 1.0}),
      K(T('spread', 'world'), ['mechanic', 'teacher'], 'FS', 4, 6, 48, {move: 'dolly', lead: 0.16, dur: 0.72, push: 1.04}),
      K(T('spread', 'died'), ['cop', 'man'], 'FS', -4, 4, 47, {move: 'dolly', lead: 0.2, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Callback on hot summer asphalt: sizzling miniature stove beside treaded black car tire, pull back to Charles beside them winking',
    keys: [
      K(R.end, 'prop:endDiptych', 'CU', 10, 20, 38, {sy: 0.18, push: 1.05}),
      K(T('end', 'sizzling'), ['magee', 'prop:endDiptych'], 'FS', 6, 7, 48, {move: 'pullpush', lead: 0.2, dur: 0.56, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
