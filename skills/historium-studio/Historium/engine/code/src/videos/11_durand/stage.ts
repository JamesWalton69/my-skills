// Character & prop staging per shot for 11_durand v2 (Napoleonic Camp, Stone Forge, Corner Deli).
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

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];

  switch (s.name) {
    case 'hook': {
      const kNo = W('hook', 'नहीं');
      P.push(
        {who: 'mechanic', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'present', 'worried'], [kNo, 'shrug', 'sad']]), gaze: [0, 0.95, 17.95]},
        {who: 'rancher', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'idle', 'worried'], [kNo, 'tired', 'sad']]), gaze: [0, 0.95, 17.95]},
      );
      break;
    }

    case 'problem': {
      const kPat = W('problem', 'पेटेंट');
      P.push(
        {who: 'goldman', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'present', 'happy'], [kPat, 'proud', 'grin']]), gaze: [0, 0.95, 17.95]},
        {who: 'banker', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'cross', 'smug'], [kPat, 'idle', 'happy']]), gaze: [0, 0.95, 17.95]},
      );
      break;
    }

    case 'idea': {
      const kMeat = W('idea', 'मांस');
      P.push(
        {who: 'goldman', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'present', 'worried'], [kMeat, 'shrug', 'surprised']]), gaze: [0, 0.95, 17.95]},
        {who: 'preacher', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'idle', 'worried'], [kMeat, 'slump', 'sad']]), gaze: [0, 0.95, 17.95]},
      );
      break;
    }

    case 'build1': {
      const kSix = W('build1', 'ताकत');
      P.push(
        {who: 'mechanic', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'idle', 'worried'], [kSix - 8, 'tired', 'sad']]), gaze: [12.0, 0.92, -1.0]},
      );
      break;
    }

    case 'mock': {
      const kChis = W('mock', 'छेनी');
      P.push(
        {who: 'woman', p: [-16.65, 0, -1.1], ...seq(lf, [[0, 'present', 'worried'], [kChis, 'slump', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
        {who: 'shopper', p: [-13.35, 0, -1.1], ...seq(lf, [[0, 'idle', 'worried'], [kChis, 'shrug', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
      );
      break;
    }

    case 'worse': {
      const kEdge = W('worse', 'नुकीले');
      P.push(
        {who: 'woman', p: [-16.65, 0, -1.1], ...seq(lf, [[0, 'present', 'worried'], [kEdge, 'slump', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
        {who: 'shopper2', p: [-13.35, 0, -1.1], ...seq(lf, [[0, 'idle', 'worried'], [kEdge, 'tired', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
      );
      break;
    }

    case 'turn': {
      const kBlade = W('turn', 'ब्लेड');
      P.push(
        {who: 'man', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'present', 'happy'], [kBlade, 'eureka', 'grin']]), gaze: [12.0, 0.92, -1.0]},
      );
      break;
    }

    case 'deal': {
      const kSafe = W('deal', 'काट');
      P.push(
        {who: 'baker', p: [-16.55, 0, -1.15], ...seq(lf, [[0, 'present', 'happy'], [kSafe, 'proud', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'woman', p: [-13.45, 0, -1.15], ...seq(lf, [[0, 'idle', 'happy'], [kSafe, 'cheer', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'kid', p: [-12.45, 0, -1.25], ...seq(lf, [[0, 'bounce', 'grin'], [kSafe, 'cheer', 'happy']]), gaze: [-15.0, 0.98, -1.35]},
      );
      break;
    }

    case 'spread': {
      const kCrank = W('spread', 'क्रैंक');
      P.push(
        {who: 'teacher', p: [-16.55, 0, -1.15], ...seq(lf, [[0, 'present', 'happy'], [kCrank, 'cheer', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'mechanic', p: [-13.45, 0, -1.15], ...seq(lf, [[0, 'idle', 'happy'], [kCrank, 'proud', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
      );
      break;
    }

    case 'end': {
      const kFifty = W('end', 'पचास');
      P.push(
        {who: 'baker', p: [-16.6, 0, -1.15], ...seq(lf, [[0, 'proud', 'happy'], [kFifty, 'wink', 'grin']]), gaze: 'cam'},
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
    clock: ['build1', 'turn'].includes(s.name) ? 22.5 : 9.0 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: 0,
  };
}
