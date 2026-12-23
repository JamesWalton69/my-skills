// Character & prop staging per shot for 10_epperson v2 (Frosted SF Porch, Neptune Beach Boardwalk, Walnut Courtroom).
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
      const kLeave = W('hook', 'दो');
      const kx = lerp(10.35, 10.55, ease(cl((lf - (kLeave - 10)) / 14)));
      P.push(
        {who: 'kid', p: [kx, 0, -0.82], ...seq(lf, [[0, 'present', 'happy'], [kLeave, 'walk', 'grin']]), gaze: [12.0, 0.9, -1.0]},
      );
      break;
    }

    case 'problem': {
      const kDrip = W('problem', 'कांटों');
      P.push(
        {who: 'woman', p: [-1.72, 0, 18.2], ...seq(lf, [[0, 'present', 'worried'], [kDrip, 'slump', 'sad']]), gaze: [0, 0.9, 17.95]},
        {who: 'shopper2', p: [1.72, 0, 18.2], ...seq(lf, [[0, 'idle', 'worried'], [kDrip, 'tired', 'sad']]), gaze: [0, 0.9, 17.95]},
      );
      break;
    }

    case 'idea': {
      const kOut = W('idea', 'बाहर');
      P.push(
        {who: 'kid', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'idle', 'happy'], [kOut - 10, 'present', 'happy']]), gaze: [12.0, 0.9, -1.0]},
      );
      break;
    }

    case 'build1': {
      const kSolid = W('build1', 'जम'), kPat = W('build1', 'पेटेंट');
      P.push(
        {who: 'kid', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'think', 'surprised'], [kSolid, 'eureka', 'grin'], [kPat - 12, 'proud', 'grin']]), gaze: [12.0, 0.92, -1.0]},
      );
      break;
    }

    case 'mock': {
      const kAss = W('mock', 'कंगाल');
      P.push(
        {who: 'youngman', p: [1.7, 0, 18.2], ...seq(lf, [[0, 'present', 'worried'], [kAss, 'slump', 'sad']]), gaze: [0, 0.9, 17.95]},
        {who: 'kid', p: [-1.7, 0, 18.2], ...seq(lf, [[0, 'idle', 'worried'], [kAss, 'slump', 'sad']]), gaze: [0, 0.9, 17.95]},
      );
      break;
    }

    case 'worse': {
      const kSue = W('worse', 'केस');
      P.push(
        {who: 'banker', p: [-16.45, 0, -1.15], ...seq(lf, [[0, 'present', 'happy'], [kSue, 'shrug', 'worried']]), gaze: [-15.0, 1.0, -1.35]},
        {who: 'preacher', p: [-13.55, 0, -1.15], ...seq(lf, [[0, 'cross', 'angry'], [kSue, 'point', 'rage']]), gaze: [-16.45, 1.1, -1.15]},
      );
      break;
    }

    case 'turn': {
      const kSplit = W('turn', 'बंटवारा');
      P.push(
        {who: 'banker', p: [-16.75, 0, -1.15], ...seq(lf, [[0, 'cross', 'smug'], [kSplit, 'present', 'happy']]), gaze: [-15.0, 1.02, -1.35]},
        {who: 'preacher', p: [-13.25, 0, -1.15], ...seq(lf, [[0, 'point', 'angry'], [kSplit, 'idle', 'smug']]), gaze: [-15.0, 1.02, -1.35]},
      );
      break;
    }

    case 'deal': {
      const kSnap = W('deal', 'जुड़वां');
      P.push(
        {who: 'woman', p: [-2.15, 0, 18.85], ...seq(lf, [[0, 'cheer', 'happy'], [kSnap, 'bounce', 'grin']]), gaze: [0, 1.0, 17.95]},
        {who: 'kid', p: [-1.45, 0, 18.95], ...seq(lf, [[0, 'bounce', 'grin'], [kSnap, 'cheer', 'happy']]), gaze: [0, 1.0, 17.95]},
        {who: 'shopper', p: [1.85, 0, 18.85], ...seq(lf, [[0, 'present', 'happy'], [kSnap, 'cheer', 'grin']]), gaze: [0, 1.0, 17.95]},
      );
      break;
    }

    case 'spread': {
      const kUni = W('spread', 'दोनों');
      P.push(
        {who: 'mechanic', p: [-1.85, 0, 18.6], ...seq(lf, [[0, 'present', 'happy'], [kUni, 'proud', 'grin']]), gaze: [0, 1.05, 17.95]},
        {who: 'teacher', p: [1.85, 0, 18.6], ...seq(lf, [[0, 'idle', 'happy'], [kUni, 'cheer', 'grin']]), gaze: [0, 1.05, 17.95]},
      );
      break;
    }

    case 'end': {
      const kOver = W('end', 'बाहर');
      P.push(
        {who: 'kid', p: [10.55, 0, -0.82], ...seq(lf, [[0, 'proud', 'happy'], [kOver - 6, 'wink', 'grin']]), gaze: 'cam'},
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
    clock: ['hook', 'idea', 'build1', 'end'].includes(s.name) ? 23.0 : 9.0 + (f / Math.max(1, TOTAL)) * 8.0,
    nStoryCars: 0,
  };
}
