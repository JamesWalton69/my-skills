// Character staging per beat for 14_canary_box (all positions validated outside solids).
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
    case 'mystery': {
      const kSeal = W('mystery', 'sealed');
      P.push(
        {who: 'mechanic', p: [-16.65, 0, -1.05], ...seq(lf, [[0, 'present', 'surprised'], [kSeal, 'think', 'surprised']]), gaze: [-15.0, 1.15, -0.9]},
        {who: 'man', p: [-13.35, 0, -1.05], ...seq(lf, [[0, 'idle', 'worried'], [kSeal, 'point', 'surprised']]), gaze: [-15.0, 1.15, -0.9]},
      );
      break;
    }

    case 'danger': {
      const kMono = W('danger', 'monoxide');
      const kUnc = W('danger', 'unconscious');
      P.push(
        {who: 'mechanic', p: [-16.65, 0, -1.05], ...seq(lf, [[0, 'think', 'worried'], [kMono, 'shrug', 'worried'], [kUnc, 'slump', 'sad']]), gaze: [-15.0, 1.15, -0.9]},
        {who: 'man', p: [-13.35, 0, -1.05], ...seq(lf, [[0, 'idle', 'worried'], [kUnc, 'tired', 'sad']]), gaze: [-16.65, 1.2, -1.05]},
      );
      break;
    }

    case 'science': {
      const kSway = W('science', 'swaying');
      P.push(
        {who: 'mechanic', p: [-16.65, 0, -1.05], ...seq(lf, [[0, 'point', 'surprised'], [kSway, 'shrug', 'worried']]), gaze: [-15.0, 1.15, -0.9]},
        {who: 'man', p: [-13.35, 0, -1.05], ...seq(lf, [[0, 'idle', 'worried'], [kSway, 'point', 'surprised']]), gaze: [-15.0, 1.15, -0.9]},
      );
      break;
    }

    case 'twist': {
      const kHald = W('twist', 'Haldane');
      P.push(
        {who: 'goldman', p: [10.65, 0, -1.05], ...seq(lf, [[0, 'cross', 'worried'], [kHald, 'eureka', 'happy']]), gaze: [12.1, 1.12, -1.0]},
        {who: 'banker', p: [13.55, 0, -1.05], ...seq(lf, [[0, 'shrug', 'sad'], [kHald, 'idle', 'surprised']]), gaze: [10.65, 1.25, -1.05]},
      );
      break;
    }

    case 'design': {
      const kBolt = W('design', 'bolted');
      P.push(
        {who: 'goldman', p: [10.65, 0, -1.05], ...seq(lf, [[0, 'present', 'happy'], [kBolt, 'point', 'grin']]), gaze: [12.1, 1.12, -1.0]},
      );
      break;
    }

    case 'tank': {
      const kOxy = W('tank', 'oxygen.');
      P.push(
        {who: 'goldman', p: [10.65, 0, -1.05], ...seq(lf, [[0, 'present', 'happy'], [kOxy, 'proud', 'grin']]), gaze: [12.1, 1.4, -1.0]},
        {who: 'youngman', p: [13.55, 0, -1.05], ...seq(lf, [[0, 'think', 'surprised'], [kOxy, 'eureka', 'surprised']]), gaze: [12.1, 1.4, -1.0]},
      );
      break;
    }

    case 'valve': {
      const kSlam = W('valve', 'slammed');
      P.push(
        {who: 'mechanic', p: [-16.65, 0, -1.05], ...seq(lf, [[0, 'point', 'surprised'], [kSlam, 'present', 'worried']]), gaze: [-15.0, 1.15, -0.9]},
        {who: 'man', p: [-13.35, 0, -1.05], ...seq(lf, [[0, 'idle', 'worried'], [kSlam, 'think', 'surprised']]), gaze: [-15.0, 1.15, -0.9]},
      );
      break;
    }

    case 'revive': {
      const kWake = W('revive', 'waking');
      P.push(
        {who: 'mechanic', p: [-16.65, 0, -1.05], ...seq(lf, [[0, 'present', 'surprised'], [kWake, 'cheer', 'grin']]), gaze: [-15.0, 1.15, -0.9]},
        {who: 'man', p: [-13.35, 0, -1.05], ...seq(lf, [[0, 'think', 'surprised'], [kWake, 'bounce', 'happy']]), gaze: [-15.0, 1.15, -0.9]},
      );
      break;
    }

    case 'escape': {
      const kYear = W('escape', '1986.');
      P.push(
        {who: 'mechanic', p: [-2.35, 0, 18.7], ...seq(lf, [[0, 'proud', 'happy'], [kYear, 'cheer', 'grin']]), gaze: [0, 1.12, 18.35]},
        {who: 'cop', p: [2.35, 0, 18.7], ...seq(lf, [[0, 'present', 'happy'], [kYear, 'proud', 'grin']]), gaze: [0, 1.12, 18.35]},
      );
      break;
    }

    case 'kicker': {
      const kBrass = W('kicker', 'brass');
      P.push(
        {who: 'goldman', p: [-1.75, 0, 18.85], ...seq(lf, [[0, 'proud', 'happy'], [kBrass, 'wink', 'grin']]), gaze: 'cam'},
        {who: 'kid', p: [1.75, 0, 18.85], ...seq(lf, [[0, 'cheer', 'grin'], [kBrass, 'bounce', 'happy']]), gaze: 'cam'},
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
    clock: ['mystery', 'danger', 'science', 'valve', 'revive'].includes(s.name) ? 23.0 : ['twist', 'design', 'tank'].includes(s.name) ? 14.0 : 17.2,
    nStoryCars: 0,
  };
}
