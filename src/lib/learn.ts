import type { Pose } from '../budgie/budgie.config';

export interface Card { id: string; tag: string; mins: number; title: string; teaser: string; pose: Pose; body: string[] }

/** Learn cards. Plain-language education only — never product recommendations (FAIS). */
export const LEARN: Card[] = [
  {
    id: 'variable', tag: 'FOR YOU', mins: 2, pose: 'reading',
    title: 'Budgeting when your hours change',
    teaser: 'Plan from your quietest month, not your best one.',
    body: [
      'If your income moves with your shifts, build your plan on a normal-to-quiet week, not your best one. BudgGo plans from 90% of your usual hours for this reason.',
      'In a good week, the extra goes to a buffer or a goal first. In a quiet week, the buffer covers the gap so your bills never depend on getting lucky with the roster.',
      'A buffer of one quiet month is a great first goal.'
    ]
  },
  {
    id: 'buffer', tag: 'BASICS', mins: 2, pose: 'saving',
    title: 'Why a small buffer beats a big plan',
    teaser: '',
    body: [
      'Most budgets break because of one surprise: a taxi strike, a broken phone, a slow week.',
      'A small buffer (even R500) stops one surprise from turning into debt. Build it before chasing bigger goals.'
    ]
  },
  {
    id: '24h', tag: 'HABITS', mins: 1, pose: 'sleep',
    title: 'The 24-hour rule for bigger buys',
    teaser: '',
    body: [
      'For anything over a set amount (say R500), wait a day before buying. If you still want it tomorrow, it is probably a considered choice, not an impulse.',
      'Before you Go has a "Sleep on it" option that does exactly this.'
    ]
  },
  {
    id: 'licence', tag: 'BASICS', mins: 2, pose: 'thinking',
    title: 'Your car licence, explained',
    teaser: '',
    body: [
      'Vehicle licence discs are renewed every year. The cost depends on your province and vehicle weight.',
      'Late renewals pick up penalties the longer you wait, so a set-aside pot that saves a small amount each month keeps it painless.'
    ]
  },
  {
    id: 'goals', tag: 'GOALS', mins: 2, pose: 'road',
    title: 'Setting goals you will actually reach',
    teaser: '',
    body: [
      'Give every goal a name, an amount and a date. "Laptop, R10 000, by March" works; "save more" doesn\'t.',
      'Break it into checkpoints. Celebrating at 25%, 50% and 75% keeps the road from feeling endless.'
    ]
  }
];
