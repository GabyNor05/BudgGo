import type { Debt, Extra, Goal, Job, Pot, Shift, Spend, Bill } from './types';
import { addDays, daysBetween, inRange, today, weekEnd, weekStart, monthsBetween, toISO, fromISO } from './dates';

const WEEKS_PER_MONTH = 52 / 12; // 4.33

const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export const shiftHours = (s: Pick<Shift, 'start' | 'end' | 'breakMin'>) => {
  let d = mins(s.end) - mins(s.start);
  if (d < 0) d += 24 * 60; // overnight shift
  return Math.max(0, (d - (s.breakMin || 0)) / 60);
};

export const shiftPay = (s: Shift, jobs: Job[]) => {
  const j = jobs.find((x) => x.id === s.jobId);
  return j && j.payType === 'hourly' ? shiftHours(s) * j.rate : 0;
};

export const shiftsIn = (shifts: Shift[], from: string, to: string, jobIds: string[] = []) =>
  shifts
    .filter((s) => inRange(s.date, from, to) && (jobIds.length === 0 || jobIds.includes(s.jobId)))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

export const extrasIn = (extras: Extra[], from: string, to: string, jobIds: string[] = []) =>
  extras.filter((e) => inRange(e.date, from, to) && (jobIds.length === 0 || jobIds.includes(e.jobId))).sort((a, b) => a.date.localeCompare(b.date));

export const totals = (list: Shift[], jobs: Job[], extras: Extra[] = []) => {
  const hours = list.reduce((a, s) => a + shiftHours(s), 0);
  const pay = list.reduce((a, s) => a + shiftPay(s, jobs), 0);
  const commission = extras.reduce((a, e) => a + e.amount, 0);
  return { hours, pay, commission, total: pay + commission };
};

/** End time from a start time and a length in hours (wraps past midnight) */
export const endFrom = (start: string, hours: number, breakMin = 0) => {
  const [h, m] = start.split(':').map(Number);
  const t = (h * 60 + m + Math.round(hours * 60) + breakMin) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

/** Repeating shifts in history: same job + weekday + times, seen 2+ times. Used for quick bulk entry. */
export const shiftPatterns = (shifts: Shift[]) => {
  const map = new Map<string, { jobId: string; dow: number; start: string; end: string; breakMin: number; count: number }>();
  for (const s of shifts) {
    const dow = new Date(s.date + 'T00:00').getDay();
    const k = `${s.jobId}|${dow}|${s.start}|${s.end}|${s.breakMin}`;
    const cur = map.get(k);
    map.set(k, cur ? { ...cur, count: cur.count + 1 } : { jobId: s.jobId, dow, start: s.start, end: s.end, breakMin: s.breakMin, count: 1 });
  }
  return [...map.values()].filter((p) => p.count >= 2).sort((a, b) => b.count - a.count).slice(0, 6);
};

/** Expected income for a normal week, from usual hours + salaries */
export const expectedWeekly = (jobs: Job[]) =>
  jobs.reduce((a, j) => a + (j.payType === 'hourly' ? j.rate * j.usualHours : j.monthly / WEEKS_PER_MONTH), 0);

/** Plan from a safe baseline: 90% of usual, in case shifts change */
export const SAFE_BASELINE = 0.9;

export const potMonthly = (p: Pot) => {
  const left = Math.max(0, p.target - p.saved);
  const m = Math.max(1, monthsBetween(today(), p.due));
  return left / m;
};
export const potOnTrack = (p: Pot) => {
  // Saving evenly from when the pot was made until it is due
  const total = Math.max(1, daysBetween(p.createdAt || today(), p.due));
  const elapsed = Math.min(total, Math.max(0, daysBetween(p.createdAt || today(), today())));
  const expected = p.target * (elapsed / total);
  const behind = expected - p.saved;
  return behind > 1 ? { ok: false, behind } : { ok: true, behind: 0 };
};

export const goalMonthly = (g: Goal) => {
  if (!g.targetDate) return 0;
  return Math.max(0, g.target - g.saved) / Math.max(1, monthsBetween(today(), g.targetDate));
};

/** Months to pay off a debt with a fixed payment (standard amortisation). Infinity if it never clears. */
export const payoffMonths = (d: Debt) => {
  const r = d.ratePct / 100 / 12;
  if (d.balance <= 0) return 0;
  if (d.payment <= 0) return Infinity;
  if (r === 0) return Math.ceil(d.balance / d.payment);
  const x = 1 - (r * d.balance) / d.payment;
  if (x <= 0) return Infinity;
  return Math.ceil(-Math.log(x) / Math.log(1 + r));
};
export const monthsFromNow = (n: number) => { const d = fromISO(today()); d.setMonth(d.getMonth() + n); return toISO(d); };

export interface Plan {
  weeklyIncome: number;
  weeklyCommitments: number;
  spentThisWeek: number;
  safeToSpend: number;
  earnedThisWeek: number;
  stillExpected: number;
  weeklyGoalSaving: number;
}

export const weekPlan = (jobs: Job[], shifts: Shift[], bills: Bill[], pots: Pot[], goals: Goal[], debts: Debt[], spends: Spend[], extras: Extra[] = [], ref = today()): Plan => {
  const from = weekStart(ref), to = weekEnd(ref);
  const expected = expectedWeekly(jobs);
  const weeklyIncome = expected * SAFE_BASELINE;
  const monthly =
    bills.reduce((a, b) => a + b.amount, 0) +
    pots.reduce((a, p) => a + potMonthly(p), 0) +
    goals.reduce((a, g) => a + goalMonthly(g), 0) +
    debts.reduce((a, d) => a + d.payment, 0);
  const weeklyCommitments = monthly / WEEKS_PER_MONTH;
  const spentThisWeek = spends.filter((s) => inRange(s.date, from, to)).reduce((a, s) => a + s.amount, 0);
  const earned = totals(shiftsIn(shifts, from, to), jobs, extrasIn(extras, from, to)).total + jobs.filter((j) => j.payType !== 'hourly').reduce((a, j) => a + j.monthly / WEEKS_PER_MONTH, 0);
  const weeklyGoalSaving = goals.reduce((a, g) => a + goalMonthly(g), 0) / WEEKS_PER_MONTH || weeklyIncome * 0.1;
  return {
    weeklyIncome,
    weeklyCommitments,
    spentThisWeek,
    safeToSpend: weeklyIncome - weeklyCommitments - spentThisWeek,
    earnedThisWeek: earned,
    stillExpected: Math.max(0, expected - earned),
    weeklyGoalSaving
  };
};

/** Goal trail checkpoints every 25% of the target */
export const checkpoints = (g: Goal) => [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(g.target * f));

/** Estimated date to reach an amount, based on recent saving pace (or the monthly need) */
export const etaFor = (g: Goal, amount: number) => {
  if (g.saved >= amount) return null;
  const days = Math.max(1, daysBetween(g.createdAt, today()));
  const pacePerDay = g.saved > 0 ? g.saved / days : goalMonthly(g) / 30;
  if (pacePerDay <= 0) return null;
  return addDays(today(), Math.ceil((amount - g.saved) / pacePerDay));
};
