// Character & prop staging per shot for 08_goodyear v2 across Woburn General Store, Outdoor Worlds, and Kitchen/Courtroom.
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
      const kLaugh = W('hook', 'laughed');
      const gx = lerp(-16.45, -16.1, ease(cl((lf - (kLaugh - 15)) / 18)));
      P.push(
        {who: 'magee', p: [gx, 0, -1.35], ...seq(lf, [[0, 'present', 'worried'], [kLaugh - 15, 'walk', 'worried'], [kLaugh + 4, 'slump', 'sad']]), gaze: [-15.0, 1.05, -0.8]},
        {who: 'rancher', p: [-17.45, 0, -0.95], ...seq(lf, [[0, 'cross', 'smug'], [kLaugh, 'point', 'grin']]), gaze: [-15.0, 1.05, -0.8]},
        {who: 'oldman', p: [-13.65, 0, -1.05], ...seq(lf, [[0, 'shrug', 'smug'], [kLaugh, 'cheer', 'grin']]), gaze: [-15.0, 1.05, -0.8]},
      );
      break;
    }

    case 'problem': {
      const kMelt = W('problem', 'melted');
      P.push(
        {who: 'shopper2', p: [-1.65, 0, 18.6], ...seq(lf, [[0, 'present', 'worried'], [kMelt, 'shrug', 'sad']]), gaze: [0, 0.85, 18.6]},
        {who: 'mechanic', p: [1.65, 0, 18.6], ...seq(lf, [[0, 'idle', 'worried'], [kMelt, 'tired', 'sad']]), gaze: [0, 0.85, 18.6]},
      );
      break;
    }

    case 'mess': {
      const kPuddle = W('mess', 'dripping');
      P.push(
        {who: 'banker', p: [1.58, 0, 18.2], ...seq(lf, [[0, 'cross', 'angry'], [kPuddle, 'point', 'rage']]), gaze: [0, 0.85, 18.5]},
        {who: 'magee', p: [-1.58, 0, 18.2], ...seq(lf, [[0, 'present', 'worried'], [kPuddle, 'slump', 'sad']]), gaze: [0, 0.85, 18.5]},
      );
      break;
    }

    case 'mock': {
      const kToss = W('mock', '"Toss'), kFeed = W('mock', '"Feed');
      P.push(
        {who: 'magee', p: [-15.95, 0, -1.25], ...seq(lf, [[0, 'present', 'happy'], [kToss, 'slump', 'sad']]), gaze: [-15.0, 0.9, -0.8]},
        {who: 'rancher', p: [-13.65, 0, -1.0], ...seq(lf, [[0, 'cross', 'smug'], [kToss, 'point', 'angry']]), talk: lf >= kToss && lf < kFeed, gaze: [-15.95, 1.1, -1.25]},
        {who: 'oldman', p: [-18.25, 0, -1.0], ...seq(lf, [[0, 'cross', 'smug'], [kFeed - 5, 'point', 'rage']]), talk: lf >= kFeed - 5, gaze: [-15.95, 1.1, -1.25]},
      );
      break;
    }

    case 'worse': {
      const kBlaze = W('worse', 'blazing');
      P.push(
        {who: 'magee', p: [-16.35, 0, -1.25], ...seq(lf, [[0, 'present', 'worried'], [kBlaze - 6, 'shrug', 'surprised']]), gaze: [-15.0, 1.05, -0.8]},
      );
      break;
    }

    case 'turn': {
      const kBounce = W('turn', 'bounce');
      P.push(
        {who: 'magee', p: [-16.35, 0, -1.25], ...seq(lf, [[0, 'think', 'worried'], [kBounce - 6, 'idle', 'surprised']]), gaze: [-15.0, 1.05, -0.8]},
      );
      break;
    }

    case 'build': {
      const kWin = W('build', 'winning');
      P.push(
        {who: 'magee', p: [10.65, 0, -1.05], ...seq(lf, [[0, 'idle', 'happy'], [kWin, 'proud', 'grin']]), gaze: [12.0, 1.02, -1.0]},
      );
      break;
    }

    case 'deal': {
      const kMedal = W('deal', 'Napoleon');
      P.push(
        {who: 'magee', p: [10.65, 0, -1.15], ...seq(lf, [[0, 'present', 'worried'], [kMedal, 'proud', 'happy']]), gaze: [12.0, 0.96, -1.0]},
        {who: 'banker', p: [13.28, 0, -1.05], ...seq(lf, [[0, 'cross', 'smug'], [kMedal, 'shrug', 'surprised']]), gaze: [12.0, 0.96, -1.0]},
        {who: 'goldman', p: [14.22, 0, -1.42], ...seq(lf, [[0, 'point', 'angry'], [kMedal, 'idle', 'surprised']]), gaze: [12.0, 0.96, -1.0]},
      );
      break;
    }

    case 'spread': {
      const kVulc = W('spread', 'vulcanized');
      P.push(
        {who: 'woman', p: [-3.35, 0, 19.2], ...seq(lf, [[0, 'cheer', 'happy'], [kVulc, 'bounce', 'grin']]), gaze: [-2.35, 1.0, 19.2]},
        {who: 'kid', p: [-2.35, 0, 19.2], ...seq(lf, [[0, 'bounce', 'grin'], [kVulc, 'cheer', 'happy']]), gaze: [-3.35, 1.0, 19.2]},
        {who: 'mechanic', p: [-1.15, 0, 19.45], ...seq(lf, [[0, 'present', 'happy'], [kVulc - 4, 'proud', 'grin']]), gaze: [1.15, 1.0, 19.45]},
        {who: 'teacher', p: [1.15, 0, 19.45], ...seq(lf, [[0, 'idle', 'happy'], [kVulc - 2, 'cheer', 'grin']]), gaze: [-1.15, 1.0, 19.45]},
        {who: 'cop', p: [2.35, 0, 19.2], ...seq(lf, [[0, 'proud', 'happy'], [kVulc, 'cheer', 'grin']]), gaze: [3.4, 1.0, 19.2]},
        {who: 'man', p: [3.4, 0, 19.2], ...seq(lf, [[0, 'cheer', 'happy'], [kVulc, 'bounce', 'grin']]), gaze: [2.35, 1.0, 19.2]},
      );
      break;
    }

    case 'end': {
      const kStove = W('end', 'sizzling');
      P.push(
        {who: 'magee', p: [1.62, 0, 19.1], ...seq(lf, [[0, 'proud', 'happy'], [kStove - 8, 'wink', 'grin']]), gaze: 'cam'},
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
    clock: ['build', 'deal'].includes(s.name) ? 22.5 : 9.0 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: 0,
  };
}
