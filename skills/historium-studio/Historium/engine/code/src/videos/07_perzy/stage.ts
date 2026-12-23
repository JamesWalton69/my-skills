// Character & prop staging per shot for 07_perzy v2.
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
      const kJust = W('hook', 'just');
      const ex = lerp(-13.4, -13.9, ease(cl((lf - (kJust - 14)) / 18)));
      P.push(
        {who: 'youngman', p: [ex, 0, -0.5], ...seq(lf, [[0, 'present', 'worried'], [kJust - 14, 'walk', 'worried'], [kJust + 6, 'eureka', 'happy']]), gaze: [-15.0, 1.2, -0.35]},
        {who: 'oldman', p: [-16.45, 0, 0.25], ...seq(lf, [[0, 'think', 'worried'], [kJust, 'idle', 'surprised']]), gaze: [-15.0, 1.2, -0.35]},
        {who: 'nurse', p: [-13.15, 0, 0.45], ...seq(lf, [[0, 'idle', 'worried'], [kJust, 'cheer', 'happy']]), gaze: [-15.0, 1.2, -0.35]},
      );
      break;
    }

    case 'problem': {
      const kSqu = W('problem', 'squinted');
      P.push(
        {who: 'oldman', p: [-16.35, 0, 0.25], ...seq(lf, [[0, 'idle', 'worried'], [kSqu, 'slump', 'sad']]), gaze: [-15.0, 0.85, 0.2]},
        {who: 'nurse', p: [-13.55, 0, 0.25], ...seq(lf, [[0, 'present', 'worried'], [kSqu, 'tired', 'sad']]), gaze: [-15.0, 0.85, 0.2]},
      );
      break;
    }

    case 'experiment': {
      const kWat = W('experiment', 'water-filled');
      P.push(
        {who: 'youngman', p: [10.82, 0, -0.05], ...seq(lf, [[0, 'idle', 'neutral'], [kWat - 6, 'proud', 'happy']]), gaze: [12.0, 1.15, -1.0]},
      );
      break;
    }

    case 'mock': {
      const kPor = W('mock', '"Porridge'), kStick = W('mock', 'Stick');
      P.push(
        {who: 'youngman', p: [-1.4, 0, 18.2], ...seq(lf, [[0, 'present', 'happy'], [kPor, 'slump', 'sad']]), gaze: [-0.2, 1.0, 18.2]},
        {who: 'mechanic', p: [-2.65, 0, 18.6], ...seq(lf, [[0, 'cross', 'smug'], [kPor, 'point', 'angry']]), talk: lf >= kPor && lf < kStick, gaze: [-1.4, 1.0, 18.2]},
        {who: 'banker', p: [-0.1, 0, 18.6], ...seq(lf, [[0, 'shrug', 'smug'], [kStick - 4, 'point', 'rage']]), talk: lf >= kStick - 4, gaze: [-1.4, 1.0, 18.2]},
      );
      break;
    }

    case 'worse': {
      const kWhite = W('worse', 'white');
      P.push(
        {who: 'youngman', p: [10.82, 0, -0.05], ...seq(lf, [[0, 'idle', 'worried'], [kWhite - 6, 'think', 'sad']]), gaze: [12.0, 1.15, -1.0]},
      );
      break;
    }

    case 'turn': {
      const kPew = W('turn', 'pewter');
      P.push(
        {who: 'youngman', p: [10.82, 0, -0.05], ...seq(lf, [[0, 'think', 'worried'], [kPew - 6, 'eureka', 'surprised']]), gaze: [12.0, 1.15, -1.0]},
      );
      break;
    }

    case 'build': {
      const kBright = W('build', 'bright');
      P.push(
        {who: 'youngman', p: [10.82, 0, -0.05], ...seq(lf, [[0, 'present', 'happy'], [kBright - 6, 'proud', 'grin']]), gaze: [12.0, 1.15, -1.0]},
      );
      break;
    }

    case 'deal': {
      const kEmp = W('deal', 'Emperor');
      P.push(
        {who: 'youngman', p: [2.25, 0, 18.95], ...seq(lf, [[0, 'present', 'happy'], [kEmp - 6, 'proud', 'grin']]), gaze: [3.4, 1.0, 18.2]},
        {who: 'grandma', p: [1.35, 0, 18.3], ...seq(lf, [[0, 'cheer', 'happy'], [kEmp - 6, 'bounce', 'grin']]), gaze: [3.4, 1.0, 18.2]},
        {who: 'kid', p: [4.65, 0, 18.85], ...seq(lf, [[0, 'bounce', 'grin'], [kEmp - 6, 'cheer', 'grin']]), gaze: [3.4, 1.0, 18.2]},
        {who: 'preacher', p: [4.65, 0, 17.55], ...seq(lf, [[0, 'idle', 'proud'], [kEmp - 4, 'present', 'grin']]), gaze: [3.4, 1.0, 18.2]},
      );
      break;
    }

    case 'spread': {
      const kRuined = W('spread', 'ruined');
      P.push(
        {who: 'baker', p: [-4.15, 0, 19.6], ...seq(lf, [[0, 'cheer', 'happy'], [kRuined, 'bounce', 'grin']]), gaze: [-3.0, 0.9, 19.6]},
        {who: 'youngwoman', p: [-1.85, 0, 19.6], ...seq(lf, [[0, 'present', 'happy'], [kRuined, 'cheer', 'grin']]), gaze: [-3.0, 0.9, 19.6]},
      );
      break;
    }

    case 'end': {
      const kBec = W('end', 'because');
      P.push(
        {who: 'youngman', p: [1.55, 0, 17.6], ...seq(lf, [[0, 'proud', 'happy'], [kBec - 6, 'wink', 'grin']]), gaze: 'cam'},
        {who: 'kid', p: [-1.65, 0, 17.6], ...seq(lf, [[0, 'cheer', 'grin'], [kBec - 4, 'bounce', 'grin']]), gaze: 'cam'},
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
    clock: ['experiment', 'worse', 'turn', 'build'].includes(s.name) ? 23.0 : 14.0 + (f / Math.max(1, TOTAL)) * 5.0,
    nStoryCars: 0,
  };
}