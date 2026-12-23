// Character & prop staging per shot for 03_upjohn.
import {TOTAL, shotAt, W, cl, ease} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];

  if (s.name === 'pain') {
    K.push({p: [-6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  } else if (s.name === 'worse') {
    // Frame DRUG STORE (x=14.4..19.4) without parked cars blocking camera corridor
    K.push({p: [11.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [24.75, 0, 9.45], ry: Math.PI, col: '#7a2f2a'});
  } else if (s.name === 'spread') {
    K.push({p: [-11.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [15.75, 0, 9.45], ry: Math.PI, col: '#3f6a4a'});
  }

  switch (s.name) {
    case 'hook': {
      const kHit = W('hook', 'hit');
      P.push(
        {who: 'magee', p: [0.0, 0, -5.55], ...seq(lf, [[0, 'present', 'happy'], [kHit, 'proud', 'smirk']]), gaze: [0, 0.15, -4.1]},
        {who: 'banker', p: [-1.25, 0, -4.95], ...seq(lf, [[0, 'cross', 'smug'], [kHit, 'shrug', 'shock']]), gaze: [0, 0.15, -4.1]},
        {who: 'oldman', p: [1.25, 0, -4.95], ...seq(lf, [[0, 'idle', 'neutral'], [kHit, 'surprised' as any, 'surprised']].map((e) => e as any)), gaze: [0, 0.15, -4.1]},
      );
      // Clean act names strictly from ActName
      P[2] = {who: 'oldman', p: [1.25, 0, -4.95], ...seq(lf, [[0, 'idle', 'smug'], [kHit, 'eureka', 'surprised']]), gaze: [0, 0.15, -4.1]};
      break;
    }

    case 'problem': {
      const kRock = W('problem', 'rock-hard');
      P.push(
        {who: 'banker', p: [-0.92, 0, -4.95], ...seq(lf, [[0, 'present', 'smug'], [kRock, 'talk', 'neutral']]), gaze: [0.92, 0.9, -4.95]},
        {who: 'shopper', p: [0.92, 0, -4.95], ...seq(lf, [[0, 'idle', 'worried'], [kRock, 'tired', 'sad']]), gaze: [-0.92, 0.9, -4.95]},
      );
      break;
    }

    case 'pain': {
      const kWalk = ease(cl(lf / 36));
      const kMelt = W('pain', 'without');
      const zw = lerp(5.15, 6.25, kWalk);
      P.push(
        {who: 'woman', p: [-0.72, 0, zw], ...seq(lf, [[0, 'tiredWalk', 'worried'], [36, 'tired', 'worried'], [kMelt, 'slump', 'sad']]), gaze: [0.72, 0.85, zw]},
        {who: 'shopper2', p: [0.72, 0, zw], ...seq(lf, [[0, 'tiredWalk', 'worried'], [36, 'slump', 'worried'], [kMelt, 'tired', 'sad']]), gaze: [-0.72, 0.85, zw]},
      );
      break;
    }

    case 'mock': {
      const kHard = W('mock', '"Hard'), kMess = W('mock', '"Don\'t');
      P.push(
        {who: 'magee', p: [0.0, 0, -4.95], ...seq(lf, [[0, 'present', 'happy'], [kHard, 'slump', 'sad']]), gaze: [0, 0.2, -4.05]},
        {who: 'banker', p: [-1.22, 0, -4.55], ...seq(lf, [[0, 'cross', 'smug'], [kHard, 'point', 'angry']]), talk: lf >= kHard && lf < kMess, gaze: [0, 0.9, -4.95]},
        {who: 'oldman', p: [1.22, 0, -4.55], ...seq(lf, [[0, 'cross', 'smug'], [kMess - 6, 'point', 'rage']]), talk: lf >= kMess - 6, gaze: [0, 0.9, -4.95]},
      );
      break;
    }

    case 'worse': {
      const kWalk = ease(cl(lf / 24));
      const kShut = W('worse', 'ledgers');
      const xM = lerp(16.55, 17.25, kWalk);
      P.push(
        {who: 'magee', p: [xM, 0, 6.1], ...seq(lf, [[0, 'walk', 'happy'], [24, 'present', 'worried'], [kShut, 'slump', 'sad']]), gaze: [18.75, 0.95, 5.95]},
        {who: 'banker', p: [18.75, 0, 5.95], ...seq(lf, [[0, 'cross', 'angry'], [kShut, 'point', 'rage']]), gaze: [xM, 0.95, 6.1]},
      );
      break;
    }

    case 'turn': {
      const kDrum = W('turn', 'drum');
      P.push(
        {who: 'magee', p: [11.35, 0, -0.15], ...seq(lf, [[0, 'think', 'tired'], [kDrum, 'eureka', 'surprised']]), gaze: [12.15, 0.9, -0.98]},
      );
      break;
    }

    case 'build': {
      const kSnow = W('build', 'snowball');
      P.push(
        {who: 'magee', p: [11.35, 0, -0.15], ...seq(lf, [[0, 'present', 'happy'], [kSnow, 'proud', 'grin']]), gaze: [12.15, 0.92, -0.98]},
      );
      break;
    }

    case 'demo':
    case 'crush':
      // Macro tabletop sequences on the demo table [0.35, 0.755, -8.2]
      break;

    case 'spread': {
      const kCity = W('spread', 'drugstores'), kSeal = W('spread', 'bottle');
      P.push(
        {who: 'magee', p: [-2.45, 0, 6.0], ...seq(lf, [[0, 'cheer', 'happy'], [kCity, 'proud', 'grin']]), gaze: [-1.45, 0.9, 6.0]},
        {who: 'nurse', p: [-1.45, 0, 6.0], ...seq(lf, [[0, 'cheer', 'grin'], [kCity, 'bounce', 'happy']]), gaze: [-2.45, 0.9, 6.0]},
        {who: 'oldman', p: [1.55, 0, 6.0], ...seq(lf, [[0, 'idle', 'happy'], [kCity - 6, 'present', 'grin']]), gaze: [2.55, 0.9, 6.0]},
        {who: 'woman', p: [2.55, 0, 6.0], ...seq(lf, [[0, 'idle', 'happy'], [kCity - 3, 'cheer', 'grin']]), gaze: [1.55, 0.9, 6.0]},
        {who: 'banker', p: [5.45, 0, 6.05], ...seq(lf, [[0, 'proud', 'happy'], [kSeal - 6, 'cheer', 'grin']]), gaze: [7.15, 0.9, 6.05]},
        {who: 'shopper2', p: [7.15, 0, 6.05], ...seq(lf, [[0, 'idle', 'happy'], [kSeal - 4, 'present', 'happy']]), gaze: [5.45, 0.9, 6.05]},
      );
      break;
    }

    case 'end': {
      const kStart = W('end', 'started');
      P.push(
        {who: 'magee', p: [-0.8, 0, -5.6], ...seq(lf, [[0, 'proud', 'happy'], [kStart, 'wink', 'grin']]), gaze: 'cam'},
      );
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: s.name === 'turn' || s.name === 'build' ? 12.0 : 10 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
