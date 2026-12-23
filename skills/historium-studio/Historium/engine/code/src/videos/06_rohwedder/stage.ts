// Character & prop staging per shot for 06_rohwedder.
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
      const kLaugh = W('hook', 'laughed');
      const gx = lerp(1.2, 0.0, ease(cl((lf - (kLaugh - 14)) / 18)));
      P.push(
        {who: 'goldman', p: [gx, 0, -5.55], ...seq(lf, [[0, 'present', 'happy'], [kLaugh - 14, 'walk', 'happy'], [kLaugh + 6, 'slump', 'worried']]), gaze: [0, 0.4, -4.1]},
        {who: 'baker', p: [-1.45, 0, -4.95], ...seq(lf, [[0, 'shrug', 'smug'], [kLaugh, 'point', 'grin']]), gaze: [0, 0.4, -4.1]},
        {who: 'oldman', p: [1.45, 0, -4.95], ...seq(lf, [[0, 'cross', 'smug'], [kLaugh, 'cheer', 'grin']]), gaze: [0, 0.4, -4.1]},
      );
      break;
    }

    case 'problem': {
      const kCrush = W('problem', 'crushing');
      P.push(
        {who: 'woman', p: [-1.15, 0, -5.1], ...seq(lf, [[0, 'present', 'worried'], [kCrush, 'slump', 'sad']]), gaze: [0, 0.35, -4.15]},
        {who: 'man', p: [1.15, 0, -5.1], ...seq(lf, [[0, 'idle', 'worried'], [kCrush, 'tired', 'sad']]), gaze: [0, 0.35, -4.15]},
      );
      break;
    }

    case 'mess': {
      const kWalk = ease(cl(lf / 36));
      const kNick = W('mess', 'knuckles');
      const zw = lerp(5.4, 6.25, kWalk);
      P.push(
        {who: 'shopper', p: [-0.82, 0, zw], ...seq(lf, [[0, 'walk', 'worried'], [36, 'tired', 'worried'], [kNick, 'shrug', 'surprised']]), gaze: [0.82, 0.9, zw]},
        {who: 'shopper2', p: [0.82, 0, zw], ...seq(lf, [[0, 'walk', 'worried'], [36, 'slump', 'worried'], [kNick, 'tired', 'sad']]), gaze: [-0.82, 0.9, zw]},
      );
      break;
    }

    case 'mock': {
      const kBread = W('mock', '"Bread'), kStick = W('mock', '"Stick');
      P.push(
        {who: 'goldman', p: [0.0, 0, -5.25], ...seq(lf, [[0, 'present', 'happy'], [kBread, 'slump', 'sad']]), gaze: [0, 0.45, -4.1]},
        {who: 'banker', p: [-1.32, 0, -4.65], ...seq(lf, [[0, 'cross', 'smug'], [kBread, 'point', 'angry']]), talk: lf >= kBread && lf < kStick, gaze: [0, 0.9, -5.25]},
        {who: 'oldman', p: [1.32, 0, -4.65], ...seq(lf, [[0, 'cross', 'smug'], [kStick - 6, 'point', 'rage']]), talk: lf >= kStick - 6, gaze: [0, 0.9, -5.25]},
      );
      break;
    }

    case 'worse': {
      const kWalk = ease(cl(lf / 24));
      const kAsh = W('worse', 'ash.');
      const xG = lerp(-23.25, -22.35, kWalk);
      P.push(
        {who: 'goldman', p: [xG, 0, 6.1], ...seq(lf, [[0, 'walk', 'worried'], [24, 'present', 'worried'], [kAsh, 'slump', 'sad']]), gaze: [-20.75, 0.95, 5.95]},
        {who: 'banker', p: [-20.75, 0, 5.95], ...seq(lf, [[0, 'cross', 'angry'], [kAsh, 'point', 'rage']]), gaze: [xG, 0.95, 6.1]},
      );
      break;
    }

    case 'turn': {
      const kWrap = W('turn', 'wrapped');
      P.push(
        {who: 'goldman', p: [10.88, 0, -0.35], ...seq(lf, [[0, 'think', 'tired'], [kWrap, 'eureka', 'surprised']]), gaze: [12.15, 0.98, -0.98]},
      );
      break;
    }

    case 'build': {
      const kWax = W('build', 'wax-paper');
      P.push(
        {who: 'goldman', p: [10.88, 0, -0.35], ...seq(lf, [[0, 'present', 'happy'], [kWax, 'proud', 'grin']]), gaze: [12.15, 0.98, -0.98]},
      );
      break;
    }

    case 'deal': {
      const kStack = W('deal', 'stacked');
      P.push(
        {who: 'goldman', p: [-1.08, 0, -8.2], ...seq(lf, [[0, 'present', 'happy'], [kStack, 'cheer', 'grin']]), gaze: [1.75, 0.9, -8.2]},
        {who: 'baker', p: [1.75, 0, -8.2], ...seq(lf, [[0, 'think', 'neutral'], [kStack, 'proud', 'happy']]), gaze: [-1.08, 0.9, -8.2]},
      );
      break;
    }

    case 'spread': {
      const kGroc = W('spread', 'grocers'), kFive = W('spread', 'five');
      P.push(
        {who: 'baker', p: [-2.35, 0, 6.0], ...seq(lf, [[0, 'cheer', 'happy'], [kGroc, 'proud', 'grin']]), gaze: [-1.45, 0.9, 6.0]},
        {who: 'woman', p: [-1.45, 0, 6.0], ...seq(lf, [[0, 'cheer', 'grin'], [kGroc, 'bounce', 'happy']]), gaze: [-2.35, 0.9, 6.0]},
        {who: 'shopper2', p: [0.85, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kGroc - 6, 'present', 'grin']]), gaze: [1.75, 0.9, 6.1]},
        {who: 'goldman', p: [1.75, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kGroc - 3, 'cheer', 'grin']]), gaze: [0.85, 0.9, 6.1]},
        {who: 'cop', p: [3.75, 0, 6.1], ...seq(lf, [[0, 'proud', 'happy'], [kFive - 4, 'cheer', 'grin']]), gaze: [5.35, 0.9, 6.1]},
        {who: 'man', p: [5.35, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kFive - 2, 'present', 'happy']]), gaze: [3.75, 0.9, 6.1]},
      );
      break;
    }

    case 'end': {
      const kStart = W('end', 'started');
      P.push(
        {who: 'goldman', p: [1.2, 0, -5.55], ...seq(lf, [[0, 'proud', 'happy'], [kStart, 'wink', 'grin']]), gaze: 'cam'},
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
    clock: s.name === 'turn' || s.name === 'build' ? 12.0 : 8.5 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: K.length,
  };
}
