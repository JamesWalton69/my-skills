// Character & prop staging per shot for 04_bowser.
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
    K.push({p: [-6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  } else if (s.name === 'worse') {
    // FIVE & DIME x = -25.4..-20: zero street lamps / hydrants near [-22.5..-20.2]
    K.push({p: [-29.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-15.75, 0, 9.45], ry: Math.PI, col: '#7a2f2a'});
  } else if (s.name === 'spread') {
    K.push({p: [-9.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [9.65, 0, 9.45], ry: Math.PI, col: '#c8432a'});
  }

  switch (s.name) {
    case 'hook': {
      const kMarb = W('hook', 'marbles');
      const hx = lerp(1.25, 0.0, ease(cl((lf - (kMarb - 12)) / 18)));
      P.push(
        {who: 'mechanic', p: [hx, 0, -5.55], ...seq(lf, [[0, 'idle', 'happy'], [kMarb - 12, 'walk', 'happy'], [kMarb + 6, 'proud', 'grin']]), gaze: [0, 0.35, -4.1]},
        {who: 'goldman', p: [-1.45, 0, -4.95], ...seq(lf, [[0, 'cross', 'neutral'], [kMarb, 'shrug', 'surprised']]), gaze: [0, 0.35, -4.1]},
        {who: 'woman', p: [1.45, 0, -4.95], ...seq(lf, [[0, 'idle', 'happy'], [kMarb, 'eureka', 'surprised']]), gaze: [0, 0.35, -4.1]},
      );
      break;
    }

    case 'problem': {
      const kScoop = W('problem', 'open');
      P.push(
        {who: 'goldman', p: [-0.95, 0, -4.95], ...seq(lf, [[0, 'present', 'worried'], [kScoop, 'shrug', 'tired']]), gaze: [0, 0.35, -4.15]},
        {who: 'shopper', p: [0.95, 0, -4.95], ...seq(lf, [[0, 'idle', 'worried'], [kScoop, 'tired', 'sad']]), gaze: [-0.95, 0.9, -4.95]},
      );
      break;
    }

    case 'mess': {
      const kWalk = ease(cl(lf / 36));
      const kSpark = W('mess', 'puddles');
      const zw = lerp(5.15, 6.25, kWalk);
      P.push(
        {who: 'woman', p: [-0.72, 0, zw], ...seq(lf, [[0, 'walk', 'worried'], [36, 'tired', 'worried'], [kSpark, 'slump', 'sad']]), gaze: [0.72, 0.85, zw]},
        {who: 'shopper2', p: [0.72, 0, zw], ...seq(lf, [[0, 'walk', 'worried'], [36, 'slump', 'worried'], [kSpark, 'tired', 'sad']]), gaze: [-0.72, 0.85, zw]},
      );
      break;
    }

    case 'mock': {
      const kFun = W('mock', '"A'), kKeep = W('mock', '"Keep');
      P.push(
        {who: 'mechanic', p: [0.0, 0, -5.25], ...seq(lf, [[0, 'present', 'happy'], [kFun, 'slump', 'sad']]), gaze: [0, 0.45, -4.1]},
        {who: 'banker', p: [-1.18, 0, -4.65], ...seq(lf, [[0, 'cross', 'smug'], [kFun, 'point', 'angry']]), talk: lf >= kFun && lf < kKeep, gaze: [0, 0.9, -5.25]},
        {who: 'oldman', p: [1.18, 0, -4.65], ...seq(lf, [[0, 'cross', 'smug'], [kKeep - 6, 'point', 'rage']]), talk: lf >= kKeep - 6, gaze: [0, 0.9, -5.25]},
      );
      break;
    }

    case 'worse': {
      const kWalk = ease(cl(lf / 24));
      const kTab = W('worse', 'counter');
      const xM = lerp(-23.25, -22.35, kWalk);
      P.push(
        {who: 'mechanic', p: [xM, 0, 6.1], ...seq(lf, [[0, 'walk', 'happy'], [24, 'present', 'worried'], [kTab, 'slump', 'sad']]), gaze: [-20.75, 0.95, 5.95]},
        {who: 'banker', p: [-20.75, 0, 5.95], ...seq(lf, [[0, 'cross', 'angry'], [kTab, 'point', 'rage']]), gaze: [xM, 0.95, 6.1]},
      );
      break;
    }

    case 'turn': {
      const kWell = W('turn', 'well');
      P.push(
        {who: 'mechanic', p: [10.88, 0, -0.35], ...seq(lf, [[0, 'think', 'tired'], [kWell, 'eureka', 'surprised']]), gaze: [12.15, 0.98, -0.98]},
      );
      break;
    }

    case 'build': {
      const kStroke = W('build', 'stroke.');
      P.push(
        {who: 'mechanic', p: [10.88, 0, -0.35], ...seq(lf, [[0, 'present', 'happy'], [kStroke, 'proud', 'grin']]), gaze: [12.15, 0.98, -0.98]},
      );
      break;
    }

    case 'deal': {
      const kGump = W('deal', 'Gumper');
      P.push(
        {who: 'mechanic', p: [-1.08, 0, -8.2], ...seq(lf, [[0, 'present', 'worried'], [kGump, 'cheer', 'grin']]), gaze: [1.75, 0.9, -8.2]},
        {who: 'goldman', p: [1.75, 0, -8.2], ...seq(lf, [[0, 'think', 'neutral'], [kGump, 'proud', 'happy']]), gaze: [-1.08, 0.9, -8.2]},
      );
      break;
    }

    case 'spread': {
      const kCars = W('spread', 'cars'), kEven = W('spread', 'Even');
      P.push(
        {who: 'goldman', p: [-2.35, 0, 6.0], ...seq(lf, [[0, 'cheer', 'happy'], [kCars, 'proud', 'grin']]), gaze: [-1.45, 0.9, 6.0]},
        {who: 'woman', p: [-1.45, 0, 6.0], ...seq(lf, [[0, 'cheer', 'grin'], [kCars, 'bounce', 'happy']]), gaze: [-2.35, 0.9, 6.0]},
        {who: 'shopper2', p: [0.85, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kCars - 6, 'present', 'grin']]), gaze: [1.75, 0.9, 6.1]},
        {who: 'mechanic', p: [1.75, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kCars - 3, 'cheer', 'grin']]), gaze: [0.85, 0.9, 6.1]},
        {who: 'cop', p: [3.75, 0, 6.1], ...seq(lf, [[0, 'proud', 'happy'], [kEven - 4, 'cheer', 'grin']]), gaze: [5.35, 0.9, 6.1]},
        {who: 'man', p: [5.35, 0, 6.1], ...seq(lf, [[0, 'idle', 'happy'], [kEven - 2, 'present', 'happy']]), gaze: [3.75, 0.9, 6.1]},
      );
      break;
    }

    case 'end': {
      const kStart = W('end', 'started');
      P.push(
        {who: 'mechanic', p: [1.25, 0, -5.55], ...seq(lf, [[0, 'proud', 'happy'], [kStart, 'wink', 'grin']]), gaze: 'cam'},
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
    clock: s.name === 'turn' || s.name === 'build' ? 6.0 : 10 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
