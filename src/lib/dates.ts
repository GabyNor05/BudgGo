// All dates are local calendar dates stored as YYYY-MM-DD strings.
export const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => toISO(new Date());
export const addDays = (s: string, n: number) => { const d = fromISO(s); d.setDate(d.getDate() + n); return toISO(d); };

/** Monday of the week containing `s` */
export const weekStart = (s: string) => { const d = fromISO(s); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return toISO(d); };
export const weekEnd = (s: string) => addDays(weekStart(s), 6);
export const monthStart = (s: string) => s.slice(0, 8) + '01';
export const monthEnd = (s: string) => { const d = fromISO(s); return toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
export const inRange = (s: string, from: string, to: string) => s >= from && s <= to;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const fmtDay = (s: string) => { const d = fromISO(s); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const fmtShort = (s: string) => { const d = fromISO(s); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const fmtLong = (s: string) => { const d = fromISO(s); return `${d.getDate()} ${['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]} ${d.getFullYear()}`; };
export const fmtRange = (a: string, b: string) => {
  const A = fromISO(a), B = fromISO(b);
  if (A.getMonth() === B.getMonth() && A.getFullYear() === B.getFullYear()) return `${A.getDate()} – ${B.getDate()} ${MONTHS[B.getMonth()]}`;
  return `${fmtShort(a)} – ${fmtShort(b)}`;
};
export const dayName = (s: string) => DAYS[fromISO(s).getDay()];
export const monthsBetween = (from: string, to: string) => {
  const A = fromISO(from), B = fromISO(to);
  return Math.max(0, (B.getFullYear() - A.getFullYear()) * 12 + (B.getMonth() - A.getMonth()) + (B.getDate() >= A.getDate() ? 0 : -1));
};
export const daysBetween = (from: string, to: string) => Math.round((fromISO(to).getTime() - fromISO(from).getTime()) / 86400000);
