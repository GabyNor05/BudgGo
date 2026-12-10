import type { Job, Shift } from './types';
import { shiftHours, shiftPay } from './calc';

const esc = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export const toCSV = (shifts: Shift[], jobs: Job[], name: string) => {
  const rows = [['Name', 'Date', 'Job', 'Start', 'End', 'Break (min)', 'Hours', 'Rate (R/h)', 'Amount (R)', 'Note']];
  shifts.forEach((s) => {
    const j = jobs.find((x) => x.id === s.jobId);
    rows.push([name, s.date, j?.name ?? '', s.start, s.end, String(s.breakMin || 0), shiftHours(s).toFixed(2), String(j?.rate ?? ''), shiftPay(s, jobs).toFixed(2), s.note ?? '']);
  });
  return rows.map((r) => r.map(esc).join(',')).join('\n');
};

export const download = (filename: string, content: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
