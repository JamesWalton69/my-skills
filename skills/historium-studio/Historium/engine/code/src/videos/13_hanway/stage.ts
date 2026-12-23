// Character & prop staging per shot for 13_hanway v2 (Fleet Street Rain Square, St. James Arcade, Paris Silk Salon).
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
      const kTrash = W('hook', 'कचरा');
      P.push(
        {who: 'goldman', p: [-1.75, 0, 18.2], ...seq(lf, [[0, 'proud', 'neutral'], [kTrash, 'shrug', 'worried']]), gaze: [0, 1.05, 17.95]},
        {who: 'rancher', p: [1.75, 0, 18.2], ...seq(lf, [[0, 'cross', 'angry'], [kTrash, 'point', 'rage']]), gaze: [0, 1.05, 17.95]},
      );
      break;
    }

    case 'problem': {
      const kRain = W('problem', 'बारिश');
      const kWet = W('problem', 'भिगोते।');
      P.push(
        {who: 'shopper', p: [-16.72, 0, -1.1], ...seq(lf, [[0, 'idle', 'worried'], [kRain, 'tired', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
        {who: 'oldman', p: [-13.28, 0, -1.1], ...seq(lf, [[0, 'shrug', 'worried'], [kWet, 'slump', 'sad']]), gaze: [-15.0, 0.95, -1.35]},
      );
      break;
    }

    case 'idea': {
      const kFem = W('idea', 'महिलाओं');
      P.push(
        {who: 'woman', p: [13.38, 0, -0.82], ...seq(lf, [[0, 'present', 'happy'], [kFem, 'cheer', 'grin']]), gaze: [12.0, 0.95, -1.0]},
        {who: 'man', p: [10.62, 0, -0.82], ...seq(lf, [[0, 'cross', 'smug'], [kFem, 'point', 'smug']]), gaze: [12.0, 0.95, -1.0]},
      );
      break;
    }

    case 'build1': {
      const kOpen = W('build1', 'पहला');
      P.push(
        {who: 'goldman', p: [-16.72, 0, -1.1], ...seq(lf, [[0, 'present', 'happy'], [kOpen, 'proud', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'man', p: [-13.28, 0, -1.1], ...seq(lf, [[0, 'think', 'surprised'], [kOpen, 'eureka', 'surprised']]), gaze: [-15.0, 0.98, -1.35]},
      );
      break;
    }

    case 'mock': {
      const kHoot = W('mock', 'हूटिंग');
      const kMin = W('mock', 'नाजुक');
      P.push(
        {who: 'goldman', p: [-1.75, 0, 18.2], ...seq(lf, [[0, 'proud', 'neutral'], [kHoot, 'shrug', 'worried']]), gaze: [0, 1.0, 17.95]},
        {who: 'mechanic', p: [1.75, 0, 18.2], ...seq(lf, [[0, 'cross', 'smug'], [kHoot, 'point', 'angry'], [kMin, 'point', 'rage']]), talk: lf >= kHoot, gaze: [-1.75, 1.05, 18.2]},
      );
      break;
    }

    case 'worse': {
      const kBan = W('worse', 'वेलिंगटन');
      P.push(
        {who: 'goldman', p: [10.62, 0, -0.82], ...seq(lf, [[0, 'shrug', 'worried'], [kBan, 'slump', 'sad']]), gaze: [12.0, 0.95, -1.0]},
        {who: 'cop', p: [13.38, 0, -0.82], ...seq(lf, [[0, 'cross', 'angry'], [kBan, 'point', 'rage']]), gaze: [12.0, 0.95, -1.0]},
      );
      break;
    }

    case 'turn': {
      const kYears = W('turn', 'सालों');
      const kDiff = W('turn', 'फर्क');
      P.push(
        {who: 'goldman', p: [10.62, 0, -0.82], ...seq(lf, [[0, 'proud', 'neutral'], [kYears, 'proud', 'grin']]), gaze: [12.0, 0.95, -1.0]},
        {who: 'youngman', p: [13.38, 0, -0.82], ...seq(lf, [[0, 'idle', 'worried'], [kDiff, 'eureka', 'surprised']]), gaze: [12.0, 0.95, -1.0]},
      );
      break;
    }

    case 'deal': {
      const kFash = W('deal', 'फैशन');
      P.push(
        {who: 'banker', p: [-16.65, 0, -1.1], ...seq(lf, [[0, 'present', 'happy'], [kFash, 'cheer', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'preacher', p: [-13.35, 0, -1.1], ...seq(lf, [[0, 'idle', 'happy'], [kFash, 'proud', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'woman', p: [-17.42, 0, -0.95], ...seq(lf, [[0, 'cheer', 'happy'], [kFash, 'bounce', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
      );
      break;
    }

    case 'spread': {
      const kBri = W('spread', 'ब्रिटेन');
      P.push(
        {who: 'banker', p: [-16.55, 0, -1.15], ...seq(lf, [[0, 'cheer', 'happy'], [kBri, 'bounce', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'woman', p: [-13.45, 0, -1.15], ...seq(lf, [[0, 'proud', 'grin'], [kBri, 'cheer', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'kid', p: [-17.40, 0, -0.92], ...seq(lf, [[0, 'bounce', 'grin'], [kBri, 'cheer', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
        {who: 'teacher', p: [-12.60, 0, -0.92], ...seq(lf, [[0, 'present', 'happy'], [kBri, 'cheer', 'grin']]), gaze: [-15.0, 0.98, -1.35]},
      );
      break;
    }

    case 'end': {
      const kHero = W('end', 'जिद्दी');
      P.push(
        {who: 'goldman', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'proud', 'happy'], [kHero, 'proud', 'grin']]), gaze: [0, 1.0, 17.95]},
        {who: 'banker', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'cheer', 'happy'], [kHero, 'cheer', 'grin']]), gaze: [0, 1.0, 17.95]},
        {who: 'woman', p: [-2.42, 0, 18.42], ...seq(lf, [[0, 'idle', 'happy'], [kHero, 'bounce', 'grin']]), gaze: [0, 1.0, 17.95]},
      );
      break;
    }
  }

  autoGaze(P, s.name);

  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0};
}
