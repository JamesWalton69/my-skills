// Character & prop staging per shot for 09_sadow v2 (Concourse/Macy's, Aruba Tarmac, Brooklyn Maker Loft).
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
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];

  switch (s.name) {
    case 'hook': {
      const kKick = W('hook', 'kicked'), kBot = W('hook', 'bottom');
      const gx = lerp(-16.6, -16.35, ease(cl((lf - (kBot - 10)) / 14)));
      P.push(
        {who: 'goldman', p: [gx, 0, -1.35], ...seq(lf, [[0, 'present', 'worried'], [kKick, 'slump', 'sad']]), gaze: [-15.0, 0.88, -1.3]},
        {who: 'banker', p: [-13.65, 0, -1.2], ...seq(lf, [[0, 'cross', 'angry'], [kKick, 'point', 'rage']]), gaze: [-16.35, 1.0, -1.35]},
      );
      break;
    }

    case 'problem': {
      const kAche = W('problem', 'ached');
      P.push(
        {who: 'man', p: [-16.3, 0, 0.3], ...seq(lf, [[0, 'slump', 'tired'], [kAche, 'tired', 'sad']]), gaze: [-15.0, 0.9, 0.3]},
        {who: 'woman', p: [-15.0, 0, 0.2], ...seq(lf, [[0, 'walk', 'worried'], [kAche, 'tired', 'sad']]), gaze: [-13.7, 1.0, 0.3]},
        {who: 'shopper', p: [-13.7, 0, 0.3], ...seq(lf, [[0, 'slump', 'worried'], [kAche, 'slump', 'sad']]), gaze: [-15.0, 0.9, 0.2]},
      );
      break;
    }

    case 'idea': {
      const kSpot = W('idea', 'gliding');
      const wx = lerp(-0.15, 1.35, ease(cl((lf - (kSpot - 20)) / 50)));
      P.push(
        {who: 'goldman', p: [-1.55, 0, 19.85], ...seq(lf, [[0, 'tired', 'worried'], [kSpot, 'eureka', 'surprised']]), gaze: [wx + 0.7, 0.9, 19.65]},
        {who: 'mechanic', p: [wx, 0, 19.65], ...seq(lf, [[0, 'walk', 'happy'], [kSpot + 10, 'present', 'grin']]), gaze: [wx + 0.85, 0.9, 19.65]},
      );
      break;
    }

    case 'build1': {
      const kLeash = W('build1', 'leash.');
      P.push(
        {who: 'goldman', p: [10.62, 0, -1.05], ...seq(lf, [[0, 'idle', 'happy'], [kLeash, 'proud', 'grin']]), gaze: [12.0, 1.02, -1.0]},
      );
      break;
    }

    case 'mock': {
      const kNo = W('mock', '"No'), kStr = W('mock', 'Carrying');
      P.push(
        {who: 'goldman', p: [-16.05, 0, 0.35], ...seq(lf, [[0, 'present', 'happy'], [kNo, 'slump', 'sad']]), gaze: [-15.0, 0.65, 0.75]},
        {who: 'banker', p: [-13.7, 0, 0.5], ...seq(lf, [[0, 'cross', 'smug'], [kNo, 'point', 'angry']]), talk: lf >= kNo && lf < kStr, gaze: [-16.05, 1.0, 0.35]},
        {who: 'preacher', p: [-18.2, 0, 0.5], ...seq(lf, [[0, 'cross', 'smug'], [kStr - 4, 'point', 'rage']]), talk: lf >= kStr - 4, gaze: [-16.05, 1.0, 0.35]},
      );
      break;
    }

    case 'worse': {
      const kTip = W('worse', 'tipped');
      P.push(
        {who: 'goldman', p: [-16.35, 0, 0.35], ...seq(lf, [[0, 'present', 'worried'], [kTip, 'slump', 'sad']]), gaze: [-14.8, 0.35, 0.8]},
        {who: 'shopper2', p: [-13.55, 0, 0.4], ...seq(lf, [[0, 'walk', 'worried'], [kTip, 'shrug', 'surprised']]), gaze: [-14.8, 0.35, 0.8]},
      );
      break;
    }

    case 'turn': {
      const kThe = W('turn', '"The');
      P.push(
        {who: 'goldman', p: [-16.45, 0, -1.3], ...seq(lf, [[0, 'present', 'worried'], [kThe, 'proud', 'happy']]), gaze: [-15.0, 0.95, -1.35]},
        {who: 'teacher', p: [-13.55, 0, -1.3], ...seq(lf, [[0, 'cross', 'smug'], [kThe, 'idle', 'happy']]), gaze: [-15.0, 0.95, -1.35]},
      );
      break;
    }

    case 'deal': {
      const kClear = W('deal', 'cleared');
      P.push(
        {who: 'woman', p: [-16.45, 0, -1.2], ...seq(lf, [[0, 'cheer', 'happy'], [kClear, 'bounce', 'grin']]), gaze: [-15.0, 1.0, -1.35]},
        {who: 'kid', p: [-13.55, 0, -1.2], ...seq(lf, [[0, 'bounce', 'grin'], [kClear, 'cheer', 'happy']]), gaze: [-15.0, 1.0, -1.35]},
        {who: 'shopper', p: [-12.5, 0, -1.35], ...seq(lf, [[0, 'idle', 'happy'], [kClear, 'cheer', 'grin']]), gaze: [-15.0, 1.0, -1.35]},
      );
      break;
    }

    case 'spread': {
      const kRoll = W('spread', 'Rollaboard.');
      P.push(
        {who: 'cop', p: [1.55, 0, 18.1], ...seq(lf, [[0, 'present', 'happy'], [kRoll, 'proud', 'grin']]), gaze: [0, 1.05, 17.9]},
      );
      break;
    }

    case 'end': {
      const kCasters = W('end', 'casters');
      P.push(
        {who: 'goldman', p: [1.62, 0, 18.1], ...seq(lf, [[0, 'proud', 'happy'], [kCasters - 6, 'wink', 'grin']]), gaze: 'cam'},
      );
      break;
    }
  }

  autoGaze(P, []);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: [],
    things: {},
    clock: ['build1'].includes(s.name) ? 22.5 : 9.0 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: 0,
  };
}
