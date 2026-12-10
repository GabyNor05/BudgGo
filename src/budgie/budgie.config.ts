/**
 * ─────────────────────────────────────────────────────────────
 *  BUDGIE CONFIG — the one place to change Budgie.
 * ─────────────────────────────────────────────────────────────
 *  • Swap artwork: replace an SVG in ./art (keep the file name),
 *    or point a pose at a new file below.
 *  • Change motion: edit the numbers in MOTIONS, or the keyframes
 *    in budgie.css (one @keyframes block per motion).
 *  • Change which motion a pose uses by default: POSES[pose].motion.
 *  Exported from Figma: Personal Projects → "BudgGo · Budgie" page,
 *  section J (illustration pack). Hello v2 / Empty v2 etc. can be
 *  added the same way once the final versions are picked.
 */
import primary from './art/primary.svg';
import hello from './art/hello.svg';
import celebrate from './art/celebrate.svg';
import thinking from './art/thinking.svg';
import sleep from './art/sleep.svg';
import saving from './art/saving.svg';
import nudge from './art/nudge.svg';
import reading from './art/reading.svg';
import clocking from './art/clocking.svg';
import road from './art/road.svg';
import empty from './art/empty.svg';

export type Motion = 'none' | 'idle' | 'wave' | 'hop' | 'breathe' | 'wobble' | 'walk' | 'peek';

export type Pose =
  | 'logo' | 'hello' | 'celebrate' | 'thinking' | 'sleep' | 'saving'
  | 'nudge' | 'reading' | 'clocking' | 'road' | 'empty';

export const POSES: Record<Pose, { src: string; motion: Motion; alt: string; use: string }> = {
  logo:      { src: primary,   motion: 'idle',    alt: 'Budgie',                      use: 'Logo, avatar in Budgie cards' },
  hello:     { src: hello,     motion: 'wave',    alt: 'Budgie waving hello',         use: 'Welcome, sign-in' },
  celebrate: { src: celebrate, motion: 'hop',     alt: 'Budgie celebrating',          use: 'Goal or checkpoint reached' },
  thinking:  { src: thinking,  motion: 'wobble',  alt: 'Budgie thinking',             use: 'Before you Go' },
  sleep:     { src: sleep,     motion: 'breathe', alt: 'Budgie asleep',               use: 'Sleep on it' },
  saving:    { src: saving,    motion: 'idle',    alt: 'Budgie putting coins in a jar', use: 'Save for it, pots' },
  nudge:     { src: nudge,     motion: 'idle',    alt: 'Budgie, a little worried',    use: 'Something is behind' },
  reading:   { src: reading,   motion: 'idle',    alt: 'Budgie reading',              use: 'Learn cards' },
  clocking:  { src: clocking,  motion: 'idle',    alt: 'Budgie with a timesheet',     use: 'Hours, timesheet export' },
  road:      { src: road,      motion: 'walk',    alt: 'Budgie walking',              use: 'Goal trail marker' },
  empty:     { src: empty,     motion: 'peek',    alt: 'Budgie peeking into an empty box', use: 'Empty states' }
};

/** Tweak timings here. Values feed CSS variables used by budgie.css */
export const MOTIONS: Record<Motion, { duration: string; amount: string; loop: boolean }> = {
  none:    { duration: '0s',   amount: '0',     loop: false },
  idle:    { duration: '3.2s', amount: '3px',   loop: true },  // gentle bob
  wave:    { duration: '1.6s', amount: '6deg',  loop: true },  // sway + bob (wing wave once art is split into layers)
  hop:     { duration: '1.8s', amount: '28px',  loop: false }, // jump, squash on landing
  breathe: { duration: '3s',   amount: '0.03',  loop: true },  // slow scale
  wobble:  { duration: '2.4s', amount: '4deg',  loop: true },  // head-tilt thinking
  walk:    { duration: '0.9s', amount: '3deg',  loop: true },  // waddle
  peek:    { duration: '2.8s', amount: '5px',   loop: true }   // lean in
};
