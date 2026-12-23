// Camera shot list & continuous takes for 10_epperson v2 (Frosted SF Porch, Neptune Beach Boardwalk, Walnut Courtroom).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  porchGlass: [[12.0, 0.92, -1.0], [0.56, 0.34, 0.30]],
  messyBowls: [[0.0, 0.96, 17.95], [0.95, 0.32, 0.34]],
  brokeCrate: [[0.0, 0.96, 17.95], [0.90, 0.34, 0.34]],
  courtSplit: [[-15.0, 1.02, -1.35], [0.95, 0.36, 0.30]],
  boardwalkPop: [[0.0, 1.06, 17.95], [0.90, 0.42, 0.34]],
  unileverFreezer: [[0.0, 1.08, 17.95], [0.95, 0.44, 0.36]],
  endDiptych: [[12.0, 0.92, -1.0], [0.64, 0.34, 0.30]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Start tight on frosted cherry soda tumbler with wooden stick on chilly 1905 porch, pull back to young Frank walking away',
    keys: [
      K(R.hook, 'prop:porchGlass', 'CU', 12, 20, 41, {sy: 0.22, push: 1.05}),
      K(T('hook', 'दो'), ['kid', 'prop:porchGlass'], 'FS', 8, 9, 49, {move: 'pullpush', lead: 0.2, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: '1905 boardwalk parlor deck: melting bowls and messy ice-cream plates dripping on families',
    keys: [
      K(R.problem, ['woman', 'shopper2'], 'FS', 0, 8, 49, {push: 1.04}),
      K(T('problem', 'कांटों'), 'prop:messyBowls', 'CU', 8, 22, 40, {move: 'arc', sy: 0.18, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'idea',
    why: 'Continuous SF frosty night porch take: Frank mixes soda powder & wooden stick -> glass freezes solid + 1924 Epsicle Patent',
    keys: [
      K(R.idea, ['kid', 'prop:porchGlass'], 'FS', 8, 9, 50, {push: 1.04}),
      K(T('idea', 'बाहर'), 'prop:porchGlass', 'CU', -10, 20, 40, {move: 'pullpush', sy: 0.18, lead: 0.18, dur: 0.56, push: 1.06}),
      K(R.build1, 'prop:porchGlass', 'CU', 6, 18, 42, {move: 'arc', sy: 0.18, lead: 0.16, dur: 0.58, push: 1.05}),
      K(T('build1', 'पेटेंट'), 'prop:porchGlass', 'CU', 0, 18, 45, {move: 'arc', sy: 0.18, lead: 0.16, dur: 0.62, push: 1.07}),
    ],
  },
  {
    name: 'mock',
    why: 'Shuttered boardwalk Epsicle kiosk: broke Frank & kid sigh beside empty liquidated crate',
    keys: [
      K(R.mock, ['kid', 'youngman'], 'FS', 0, 8, 49, {push: 1.03}),
      K(T('mock', 'सामान'), 'prop:brokeCrate', 'CU', 6, 20, 40, {move: 'arc', sy: 0.18, lead: 0.18, dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'worse',
    why: '1930s Federal Walnut Supreme Courtroom: Joe Lowe vs Good Humor lawsuit over twin pops',
    keys: [
      K(R.worse, ['banker', 'preacher'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('worse', 'केस'), ['preacher', 'banker'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.18, dur: 0.45, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'turn',
    why: 'Brass Scales of Justice divide chocolate ice cream bar (Good Humor) from twin water pop (Popsicle)',
    keys: [
      K(R.turn, ['banker', 'preacher'], 'FS', 0, 7, 49, {push: 1.04}),
      K(T('turn', 'आइसक्रीम'), 'prop:courtSplit', 'CU', 0, 18, 43, {move: 'pullpush', sy: 0.18, lead: 0.16, dur: 0.6, push: 1.07}),
    ],
  },
  {
    name: 'deal',
    why: 'Festive 5-cent Neptune Beach boardwalk stand: cheering crowd as twin cherry pop snaps cleanly in two',
    keys: [
      K(R.deal, ['woman', 'kid', 'shopper'], 'FS', 0, 7, 50, {push: 1.03}),
      K(T('deal', 'जुड़वां'), 'prop:boardwalkPop', 'CU', 8, 18, 41, {move: 'arc', sy: 0.18, lead: 0.18, dur: 0.58, push: 1.07}),
    ],
  },
  {
    name: 'spread',
    why: '1989 Unilever illuminated boardwalk freezer uniting Good Humor bars & Popsicles',
    keys: [
      K(R.spread, ['mechanic', 'teacher'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('spread', 'दोनों'), 'prop:unileverFreezer', 'CU', -6, 16, 42, {move: 'arc', sy: 0.18, lead: 0.18, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Closing frosty porch callback: 1905 frozen tumbler beside snapping twin pop, pull back to young Frank winking',
    keys: [
      K(R.end, 'prop:endDiptych', 'CU', 6, 18, 42, {sy: 0.2, push: 1.05}),
      K(T('end', 'बाहर'), ['kid', 'prop:endDiptych'], 'FS', 8, 9, 49, {move: 'pullpush', lead: 0.2, dur: 0.56, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
