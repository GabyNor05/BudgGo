export type PayType = 'hourly' | 'salary' | 'other';

export interface Job {
  id: string;
  name: string;
  payType: PayType;
  /** Rand per hour (hourly jobs) */
  rate: number;
  /** Rand per month (salary / other) */
  monthly: number;
  /** Usual hours a week, used to estimate income before shifts are logged */
  usualHours: number;
  /** Shift presets, e.g. 4 h from 08:00. End time is worked out from these. */
  shiftTypes?: ShiftType[];
}

export interface ShiftType { id: string; hours: number; start: string }

/** Commission, tips or bonuses (e.g. Google review commission). Shown on timesheets. */
export interface Extra { id: string; jobId: string; date: string; amount: number; note: string }

export interface Shift {
  id: string;
  jobId: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  end: string; // HH:MM
  breakMin: number;
  note?: string;
}

export interface Bill { id: string; name: string; amount: number; dueDay: number }
export interface Pot { id: string; name: string; target: number; saved: number; due: string; createdAt: string }
export interface Goal { id: string; name: string; target: number; saved: number; targetDate?: string; createdAt: string; history: { date: string; amount: number }[] }
export interface Debt { id: string; name: string; balance: number; ratePct: number; payment: number }
export interface Spend { id: string; date: string; amount: number; note: string }
export interface Decision { id: string; item: string; price: number; choice: 'save' | 'sleep' | 'go'; date: string; remindAt?: string }

export type Template = 'classic' | 'minimal' | 'banded' | 'grid';
export type Period = 'week' | 'month' | 'custom' | 'all';

export interface ExportPrefs {
  period: Period;
  from: string;
  to: string;
  jobIds: string[]; // empty = all jobs
  includeTimes: boolean;
  /** Break column. Hidden automatically when no breaks were taken in the period. */
  includeBreaks?: boolean;
  includeEarnings: boolean;
  signature: boolean;
  logo: boolean;
  template: Template;
  managerName: string;
}

export interface Profile { name: string; onboarded: boolean; reminderTone: 'gentle' | 'facts' | 'tough' | 'off' }
