// Character & prop staging per shot for 05_hubbell.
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

  if (s.name === 'mess') {
    K.push({p: [-7.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [7.25, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  } else if (s.name === 'worse') {
    K.push({p: [-29.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-15.75, 0, 9.45], ry: Math.PI, col: '#7a2f2a'});
  } else if (s.name === 'spread') {
    K.push({p: [-9.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [9.65, 0, 9.45], ry: Math.PI, col: '#c8432a'});
  }

  switch (s.name) {
    case 'hook': {
      const kBulb = W('hook', 'unscrewing');
      const hx = lerp(1.25, 0.0, ease(cl((lf - (kBulb - 12)) / 18)));
      P.push(
        {who: 'mechanic', p: [hx, 0, -5.55], ...seq(lf, [[0, 'idle', 'happy'], [kBulb - 12, 'walk', 'happy'], [kBulb + 6, 'proud', 'grin']]), gaze: [0, 0.42, -4.1]},
        {who: 'goldman', p: [-1.45, 0, -4.95], ...seq(lf, [[0, 'cross', 'neutral'], [kBulb, 'shrug', 'surprised']]), gaze: [0, 0.42, -4.1]},
        {who: 'woman', p: [1.45, 0, -4.95], ...seq(lf, [[0, 'idle', 'happy'], [kBulb, 'eureka', 'surprised']]), gaze: [0, 0.42, -4.1]},
      );
      break;
    }

    case 'problem': {
      const kClimb = W('problem', 'climbing');
      P.push(
        {who: 'woman', p: [-1.25, 0, -6.25], ...seq(lf, [[0, 'present', 'worried'], [kClimb, 'point', 'tired']]), gaze: [0, 1.3, -4.1]},
        {who: 'man', p: [1.25, 0, -6.25], ...seq(lf, [[0, 'idle', 'worried'], [kClimb, 'shrug', 'sad']]), gaze: [0, 1.3, -4.1]},
      );
      break;
    }

    case 'mess': {
      const kWalk = ease(cl(lf / 36));
      const kSparks = W('mess', 'sparks');
      const zw = lerp(5.75, 6.35, kWalk);
      P.push(
        {who: 'shopper', p: [-0.85, 0, zw], ...seq(lf, [[0, 'walk', 'worried'], [36, 'tired', 'worried'], [kSparks, 'shrug', 'surprised']]), gaze: [0.85, 0.9, zw]},
        {who: 'shopper2', p: [0.85, 0, zw], ...seq(lf, [[0, 'walk', 'worried'], [36, 'slump', 'worried'], [kSparks, 'tired', 'sad']]), gaze: [-0.85, 0.9, zw]},
      );
      break;
    }

    case 'mock': {
      const kTwist = W('mock', '"Twist'), kNob = W('mock', '"Nobody');
      P.push(
        {who: 'mechanic', p: [0.0, 0, -5.25], ...seq(lf, [[0, 'present', 'happy'], [kTwist, 'slump', 'sad']]), gaze: [0, 0.45, -4.1]},
        {who: 'banker', p: [-1.18, 0, -4.65], ...seq(lf, [[0, 'cross', 'smug'], [kTwist, 'point', 'angry']]), talk: lf >= kTwist && lf < kNob, gaze: [0, 0.9, -5.25]},
        {who: 'oldman', p: [1.18, 0, -4.65], ...seq(lf, [[0, 'cross', 'smug'], [kNob - 6, 'point', 'rage']]), talk: lf >= kNob - 6, gaze: [0, 0.9, -5.25]},
      );
      break;
    }

    case 'worse': {
      const kWalk = ease(cl(lf / 24));
      const kBurnt = W('worse', 'extension');
      const xM = lerp(-23.25, -22.35, kWalk);
      P.push(
        {who: 'mechanic', p: [xM, 0, 6.1], ...seq(lf, [[0, 'walk', 'happy'], [24, 'present', 'worried'], [kBurnt, 'slump', 'sad']]), gaze: [-20.75, 0.95, 5.95]},
        {who: 'rancher', p: [-20.75, 0, 5.95], ...seq(lf, [[0, 'cross', 'angry'], [kBurnt, 'point', 'rage']]), gaze: [xM, 0.95, 6.1]},
      );
      break;
    }

    case 'turn': {
      const kPull = W('turn', 'pull-chain');
      P.push(
        {who: 'mechanic', p: [10.88, 0, -0.35], ...seq(lf, [[0, 'think', 'tired'], [kPull, 'eureka', 'surprised']]), gaze: [12.15, 1.75, -0.95]},
      );
      break;
    }

    case 'build': {
      const kSnap = W('build', 'snapping');
      P.push(
        {who: 'mechanic', p: [10.88, 0, -0.35], ...seq(lf, [[0, 'present', 'happy'], [kSnap, 'proud', 'grin']]), gaze: [12.15, 1.0, -0.98]},
      );
      break;
    }

    case 'deal': {
      const kFlat = W('deal', 'flatirons');
      P.push(
        {who: 'mechanic', p: [-1.08, 0, -8.2], ...seq(lf, [[0, 'present', 'happy'], [kFlat, 'cheer', 'grin']]), gaze: [1.75, 0.9, -8.2]},
        {who: 'goldman', p: [1.75, 0, -8.2], ...seq(lf, [[0, 'think', 'neutral'], [kFlat, 'proud', 'happy']]), gaze: [-1.08, 0.9, -8.2]},
      );
      break;
    }

    case 'spread': {
      const kWire = W('spread', 'wiring'), kOne = W('spread', 'one');
      P.push(
        {who: 'goldman', p: [-2.35, 0, 6.0], ...seq(lf, [[0, 'cheer', 'happy'], [kWire, 'proud', 'grin']]), gaze: [-1.45, 0.9, 6.0]},
        {who: 'woman', p: [-1.45, 0, 6.0], ...seq(lf, [[0, 'cheer', 'grin'], [kWire, 'bounce', 'happy']]), gaze: [-2.35, 0.9, 6.0]},
        {who: 'shopper2', p: [0.85, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kWire - 6, 'present', 'grin']]), gaze: [1.75, 0.9, 6.1]},
        {who: 'mechanic', p: [1.75, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kWire - 3, 'cheer', 'grin']]), gaze: [0.85, 0.9, 6.1]},
        {who: 'cop', p: [3.75, 0, 6.1], ...seq(lf, [[0, 'proud', 'happy'], [kOne - 4, 'cheer', 'grin']]), gaze: [5.35, 0.9, 6.1]},
        {who: 'man', p: [5.35, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kOne - 2, 'present', 'happy']]), gaze: [3.75, 0.9, 6.1]},
      );
      break;
    }

    case 'end': {
      const kRem = W('end', 'remember');
      P.push(
        {who: 'mechanic', p: [1.25, 0, -5.55], ...seq(lf, [[0, 'proud', 'happy'], [kRem, 'wink', 'grin']]), gaze: 'cam'},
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
    things: {hydrants: true, lamps: true, mailbox: true, bins: true},
    clock: 9.2 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: K.length,
  };
}
