// Character & prop staging per shot for 12_james v2 (USS Navy Deck, Clifton Attic, Gimbels Rotunda & 1963 TV).
import {TOTAL, shotAt, W} from '../../engine/core/clock';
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
      const kToy = W('hook', 'सबसे');
      P.push(
        {who: 'cop', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'idle', 'surprised'], [kToy, 'cheer', 'grin']]), gaze: [0, 1.0, 17.95]},
        {who: 'magee', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'think', 'surprised'], [kToy, 'eureka', 'grin']]), gaze: [0, 1.0, 17.95]},
      );
      break;
    }

    case 'problem': {
      const kPitch = W('problem', 'हिलते');
      P.push(
        {who: 'magee', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'present', 'worried'], [kPitch, 'shrug', 'sad']]), gaze: [0, 0.95, 17.95]},
        {who: 'mechanic', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'idle', 'worried'], [kPitch, 'tired', 'sad']]), gaze: [0, 0.95, 17.95]},
      );
      break;
    }

    case 'idea': {
      const kBoard = W('idea', 'तख्ते');
      P.push(
        {who: 'youngman', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'present', 'surprised'], [kBoard, 'eureka', 'grin']]), gaze: [12.0, 0.95, -1.0]},
      );
      break;
    }

    case 'build1': {
      const kSpiral = W('build1', 'स्पायरल');
      P.push(
        {who: 'youngman', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'idle', 'happy'], [kSpiral, 'proud', 'grin']]), gaze: [12.0, 0.95, -1.0]},
      );
      break;
    }

    case 'mock': {
      const kLaugh = W('mock', 'हंसने');
      P.push(
        {who: 'youngman', p: [-16.65, 0, -1.1], ...seq(lf, [[0, 'present', 'happy'], [kLaugh, 'slump', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
        {who: 'banker', p: [-13.35, 0, -1.1], ...seq(lf, [[0, 'cross', 'smug'], [kLaugh, 'point', 'angry']]), gaze: [-16.65, 1.05, -1.1]},
      );
      break;
    }

    case 'worse': {
      const kRamp = W('worse', 'ढलान');
      P.push(
        {who: 'shopper', p: [-16.65, 0, -1.1], ...seq(lf, [[0, 'idle', 'sad'], [kRamp, 'present', 'surprised']]), gaze: [-15.0, 0.95, -1.35]},
        {who: 'woman', p: [-13.35, 0, -1.1], ...seq(lf, [[0, 'shrug', 'worried'], [kRamp, 'cheer', 'happy']]), gaze: [-15.0, 0.95, -1.35]},
      );
      break;
    }

    case 'turn': {
      const kSold = W('turn', 'बिक');
      P.push(
        {who: 'woman', p: [-16.65, 0, -1.15], ...seq(lf, [[0, 'cheer', 'happy'], [kSold, 'bounce', 'grin']]), gaze: [-15.0, 1.0, -1.35]},
        {who: 'kid', p: [-13.35, 0, -1.15], ...seq(lf, [[0, 'bounce', 'grin'], [kSold, 'cheer', 'happy']]), gaze: [-15.0, 1.0, -1.35]},
        {who: 'shopper2', p: [-12.35, 0, -1.25], ...seq(lf, [[0, 'idle', 'happy'], [kSold, 'cheer', 'grin']]), gaze: [-15.0, 1.0, -1.35]},
      );
      break;
    }

    case 'deal': {
      const kTV = W('deal', 'टीवी');
      P.push(
        {who: 'youngwoman', p: [-16.6, 0, -1.15], ...seq(lf, [[0, 'think', 'sad'], [kTV - 6, 'proud', 'grin']]), gaze: [-15.0, 1.05, -1.35]},
        {who: 'kid', p: [-13.4, 0, -1.15], ...seq(lf, [[0, 'idle', 'worried'], [kTV - 4, 'cheer', 'happy']]), gaze: [-15.0, 1.05, -1.35]},
      );
      break;
    }

    case 'spread': {
      const kAnt = W('spread', 'एंटीना');
      P.push(
        {who: 'cop', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'present', 'happy'], [kAnt, 'proud', 'grin']]), gaze: [0, 1.15, 17.95]},
        {who: 'rancher', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'idle', 'happy'], [kAnt, 'cheer', 'grin']]), gaze: [0, 1.15, 17.95]},
      );
      break;
    }

    case 'end': {
      const kBetty = W('end', 'बेटी');
      P.push(
        {who: 'youngwoman', p: [-16.65, 0, -1.15], ...seq(lf, [[0, 'proud', 'happy'], [kBetty - 6, 'wink', 'grin']]), gaze: 'cam'},
        {who: 'youngman', p: [-13.35, 0, -1.15], ...seq(lf, [[0, 'proud', 'happy'], [kBetty - 6, 'cheer', 'grin']]), gaze: 'cam'},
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
    clock: ['idea', 'build1'].includes(s.name) ? 22.5 : 9.0 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: 0,
  };
}
