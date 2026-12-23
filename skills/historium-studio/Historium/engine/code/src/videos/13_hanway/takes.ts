// Camera shot list & takes for 13_hanway v2 (Fleet Street Rain, St. James Limestone Arcade, Paris Silk Salon).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  fleetPlinth: [[0.0, 1.04, 17.95], [0.76, 0.36, 0.32]],
  arcadeBench: [[-15.0, 1.02, -1.35], [0.78, 0.38, 0.34]],
  salonDesk: [[12.0, 0.96, -1.0], [0.72, 0.34, 0.30]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Open tight on oiled-silk whalebone umbrella under pouring rain & tossed street trash, pull out to angry Fleet Street driver & calm Jonas Hanway',
    keys: [
      K(R.hook, 'prop:fleetPlinth', 'CU', 12, 22, 41, {sy: 0.22, push: 1.05}),
      K(T('hook', 'गाड़ीवालों'), ['goldman', 'rancher'], 'FS', 0, 8, 50, {move: 'pullpush', lead: 0.20, dur: 0.62, push: 1.06}),
    ],
  },
  {
    name: 'problem',
    why: '18th-century St. James Arcade: expensive miniature Hackney coach fare vs drenched Navy wool cloak dripping rain',
    keys: [
      K(R.problem, ['shopper', 'oldman'], 'FS', 0, 8, 49, {push: 1.03}),
      K(T('problem', 'गाड़ी'), 'prop:arcadeBench', 'CU', -8, 20, 42, {move: 'arc', sy: 0.20, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'idea',
    why: '1705 Paris Cream-Gold Silk Damask Salon: dainty crimson & champagne lace folding parasols dismissed as strictly feminine',
    keys: [
      K(R.idea, ['man', 'woman'], 'FS', 0, 8, 50, {push: 1.03}),
      K(T('idea', 'फोल्डिंग'), 'prop:salonDesk', 'CU', 8, 20, 42, {move: 'arc', sy: 0.20, lead: 0.18, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'build1',
    why: '1750 St. James Colonnade: Jonas Hanway opens Britain first stout oiled-silk & whalebone gentleman canopy',
    keys: [
      K(R.build1, ['goldman', 'man'], 'FS', 0, 7, 49, {push: 1.04}),
      K(T('build1', 'पहला'), 'prop:arcadeBench', 'CU', 0, 18, 42, {move: 'pullpush', sy: 0.22, lead: 0.16, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'mock',
    why: 'Rainy Fleet Street cobblestones: Hackney driver hoots and sneers "Mincing Frenchman!" beside timber street bollard',
    keys: [
      K(R.mock, ['goldman', 'mechanic'], 'FS', 0, 7, 50, {push: 1.03}),
      K(T('mock', 'हूटिंग'), ['mechanic', 'goldman'], 'MS', 14, 7, 46, {move: 'arc', lead: 0.18, dur: 0.45, track: 14, push: 1.05}),
    ],
  },
  {
    name: 'worse',
    why: 'Wellington decree desk in warm study: garbage-throwing fare threat & red wax military umbrella ban',
    keys: [
      K(R.worse, ['goldman', 'cop'], 'FS', 0, 8, 50, {push: 1.03}),
      K(T('worse', 'वेलिंगटन'), 'prop:salonDesk', 'CU', -6, 18, 42, {move: 'arc', sy: 0.20, lead: 0.16, dur: 0.60, push: 1.06}),
    ],
  },
  {
    name: 'turn',
    why: 'Stubborn persistence across three decades: dry brushed wool beside brass calendar 1750 -> 1780 while doubter watches amazed',
    keys: [
      K(R.turn, ['goldman', 'youngman'], 'FS', 0, 8, 50, {push: 1.04}),
      K(T('turn', 'सूखे'), 'prop:salonDesk', 'CU', 6, 18, 42, {move: 'pullpush', sy: 0.22, lead: 0.16, dur: 0.58, push: 1.06}),
    ],
  },
  {
    name: 'deal',
    why: 'St. James showroom counter: bespoke forest-green, burgundy and black folding models ordered by gentlemen & merchants',
    keys: [
      K(R.deal, ['woman', 'banker', 'preacher'], 'FS', 0, 7, 50, {push: 1.04}),
      K(T('deal', 'फोल्डिंग'), 'prop:arcadeBench', 'CU', -6, 18, 42, {move: 'arc', sy: 0.20, lead: 0.16, dur: 0.60, push: 1.06}),
    ],
  },
  {
    name: 'spread',
    why: 'Public scorn flips completely across crowded St. James promenade: multi-color canopies displayed everywhere',
    keys: [
      K(R.spread, ['kid', 'banker', 'woman', 'teacher'], 'FS', 0, 7, 52, {push: 1.04}),
      K(T('spread', 'पोर्टेबल'), 'prop:arcadeBench', 'CU', 6, 18, 43, {move: 'arc', sy: 0.22, lead: 0.18, dur: 0.60, push: 1.06}),
    ],
  },
  {
    name: 'end',
    why: 'Golden break over Fleet Street Square: popping open canonical black & gold-ferrule British umbrellas beside miniature pocket canopy',
    keys: [
      K(R.end, 'prop:fleetPlinth', 'CU', -8, 18, 43, {sy: 0.22, push: 1.05}),
      K(T('end', 'जिद्दी'), ['woman', 'goldman', 'banker'], 'FS', 0, 8, 50, {move: 'pullpush', lead: 0.20, dur: 0.62, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
