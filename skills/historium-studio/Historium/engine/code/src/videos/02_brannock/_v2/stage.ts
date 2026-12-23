// Character & prop staging per shot for 02_brannock.
import {TOTAL, shotAt, W, cl, ease, type V3} from '../../engine/core/clock';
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
  // Keep story cars outside the camera corridors used in pinch / worse / spread
  if (s.name === 'pinch') {
    K.push({p: [-6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  } else if (s.name === 'worse') {
    K.push({p: [20.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [33.75, 0, 9.45], ry: Math.PI, col: '#7a2f2a'});
  } else if (s.name === 'spread') {
    K.push({p: [-11.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [15.75, 0, 9.45], ry: Math.PI, col: '#3f6a4a'});
  }

  switch (s.name) {
    case 'hook': {
      const kLaugh = W('hook', 'veteran');
      P.push(
        {who: 'youngman', p: [-0.95, 0, -5.5], ...seq(lf, [[0, 'present', 'happy'], [kLaugh, 'slump', 'worried']]), gaze: [0, 0.15, -4.1]},
        {who: 'oldman', p: [-1.45, 0, -4.95], ...seq(lf, [[0, 'shrug', 'smug'], [kLaugh, 'point', 'grin']]), gaze: [-0.95, 0.9, -5.5]},
        {who: 'shopper2', p: [1.15, 0, -4.95], ...seq(lf, [[0, 'cross', 'smug'], [kLaugh, 'cheer', 'grin']]), gaze: [-0.95, 0.9, -5.5]},
      );
      break;
    }

    case 'problem': {
      const kStick = W('problem', 'wooden');
      P.push(
        {who: 'oldman', p: [-0.85, 0, -4.95], ...seq(lf, [[0, 'talk', 'smug'], [kStick, 'present', 'neutral']]), gaze: [0.85, 0.9, -4.95]},
        {who: 'woman', p: [0.85, 0, -4.95], ...seq(lf, [[0, 'idle', 'happy'], [kStick, 'tired', 'worried']]), gaze: [-0.85, 0.9, -4.95]},
      );
      break;
    }

    case 'pinch': {
      const kWalk = ease(cl(lf / 42));
      const kLimp = W('pinch', 'limping'), kPinch = W('pinch', 'pinched');
      const zw = lerp(4.55, 6.2, kWalk);
      P.push(
        {who: 'woman', p: [-0.68, 0, zw], ...seq(lf, [[0, 'walk', 'happy'], [42, 'idle', 'happy'], [kLimp, 'tired', 'worried'], [kPinch, 'slump', 'sad']]), gaze: [0.68, 0.85, zw]},
        {who: 'shopper', p: [0.68, 0, zw], ...seq(lf, [[0, 'walk', 'happy'], [42, 'idle', 'happy'], [kLimp, 'slump', 'worried'], [kPinch, 'tired', 'sad']]), gaze: [-0.68, 0.85, zw]},
      );
      break;
    }

    case 'sketch': {
      const kMid = W('sketch', 'midnight');
      P.push(
        {who: 'youngman', p: [11.45, 0, -0.22], ...seq(lf, [[0, 'think', 'tired'], [kMid, 'eureka', 'surprised']]), gaze: [11.85, 0.9, -1.0]},
      );
      break;
    }

    case 'build': {
      const kErect = W('build', 'Erector');
      P.push(
        {who: 'youngman', p: [11.45, 0, -0.22], ...seq(lf, [[0, 'present', 'happy'], [kErect, 'proud', 'grin']]), gaze: [12.3, 0.95, -0.98]},
      );
      break;
    }

    case 'mock': {
      const kStick = W('mock', 'stick'), kToy = W('mock', 'toy');
      P.push(
        {who: 'youngman', p: [0.0, 0, -4.95], ...seq(lf, [[0, 'present', 'happy'], [kStick, 'slump', 'sad']]), gaze: [0, 0.2, -4.1]},
        {who: 'oldman', p: [-1.15, 0, -4.55], ...seq(lf, [[0, 'cross', 'smug'], [kStick, 'point', 'angry']]), talk: lf >= kStick && lf < kToy, gaze: [0, 0.9, -4.95]},
        {who: 'shopper2', p: [1.15, 0, -4.55], ...seq(lf, [[0, 'cross', 'smug'], [kToy - 10, 'point', 'rage']]), talk: lf >= kToy - 10, gaze: [0, 0.9, -4.95]},
      );
      break;
    }

    case 'worse': {
      const kWalk = ease(cl(lf / 26));
      const kSlam = W('worse', 'slammed');
      const xY = lerp(26.35, 27.1, kWalk);
      P.push(
        {who: 'youngman', p: [xY, 0, 6.05], ...seq(lf, [[0, 'walk', 'happy'], [26, 'present', 'happy'], [kSlam, 'slump', 'sad']]), gaze: [28.45, 0.95, 5.85]},
        {who: 'banker', p: [28.45, 0, 5.85], ...seq(lf, [[0, 'cross', 'angry'], [kSlam, 'point', 'rage']]), gaze: [xY, 0.95, 6.05]},
      );
      break;
    }

    case 'turn': {
      const kMiss = W('turn', 'missed');
      P.push(
        {who: 'youngman', p: [-0.85, 0, -8.35], ...seq(lf, [[0, 'think', 'smirk'], [kMiss, 'eureka', 'wink']]), gaze: 'cam'},
      );
      break;
    }

    case 'reason':
      // Tabletop close-up on the two toy cars (Charles already introduced the idea in [turn])
      break;

    case 'three':
      // Macro tabletop shot of the animated Brannock Device; keep cast clear so zero EDGE crops occur
      break;

    case 'spread': {
      const kRival = W('spread', 'rival'), kArmy = W('spread', 'Army');
      P.push(
        {who: 'youngman', p: [-2.48, 0, 6.0], ...seq(lf, [[0, 'cheer', 'happy'], [kRival, 'proud', 'grin']]), gaze: [-1.62, 0.9, 6.0]},
        {who: 'woman', p: [-1.62, 0, 6.0], ...seq(lf, [[0, 'cheer', 'grin'], [kRival, 'bounce', 'happy']]), gaze: [-2.48, 0.9, 6.0]},
        {who: 'banker', p: [1.58, 0, 6.0], ...seq(lf, [[0, 'idle', 'happy'], [kRival - 8, 'present', 'grin']]), gaze: [2.52, 0.9, 6.0]},
        {who: 'shopper2', p: [2.52, 0, 6.0], ...seq(lf, [[0, 'idle', 'happy'], [kRival - 4, 'wink', 'grin']]), gaze: [1.58, 0.9, 6.0]},
        {who: 'cop', p: [5.55, 0, 6.05], ...seq(lf, [[0, 'proud', 'happy'], [kArmy, 'cheer', 'grin']]), gaze: [7.15, 0.9, 6.05]},
        {who: 'man', p: [7.15, 0, 6.05], ...seq(lf, [[0, 'idle', 'happy'], [kArmy, 'present', 'happy']]), gaze: [5.55, 0.9, 6.05]},
      );
      break;
    }

    case 'end': {
      const kStart = W('end', 'started');
      P.push(
        {who: 'youngman', p: [-0.75, 0, -5.5], ...seq(lf, [[0, 'proud', 'happy'], [kStart, 'wink', 'grin']]), gaze: 'cam'},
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
    clock: s.name === 'sketch' || s.name === 'build' ? 12.0 : 10 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
