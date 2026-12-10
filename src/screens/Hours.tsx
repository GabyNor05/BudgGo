import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { extrasIn, shiftHours, shiftPay, shiftsIn, totals } from '../lib/calc';
import { addDays, dayName, fmtRange, fromISO, monthEnd, monthStart, today, toISO, weekEnd, weekStart } from '../lib/dates';
import { hrs, num, rand, uid } from '../lib/money';
import { Chips, DateField, Empty, Field, Icon, Sheet } from '../components/ui';
import type { Extra, Shift } from '../lib/types';

type View = 'week' | 'month';
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const short = (n: number) => (n >= 1000 ? `R${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : `R${Math.round(n)}`);

export default function Hours() {
  const nav = useNavigate();
  const { jobs, shifts, extras, upsert, remove } = useStore();
  const [open, setOpen] = useState(false);
  const [c, setC] = useState({ jobId: '', date: today(), amount: '', note: 'Google reviews' });
  const [view, setView] = useState<View>('week');
  const [ref, setRef] = useState(today());
  const [day, setDay] = useState<string | null>(null);
  const [job, setJob] = useState<string>('all');
  const jobIds = job === 'all' ? [] : [job];

  const from = view === 'week' ? weekStart(ref) : monthStart(ref);
  const to = view === 'week' ? weekEnd(ref) : monthEnd(ref);
  const allShifts = shiftsIn(shifts, from, to, jobIds);
  const allExtras = extrasIn(extras, from, to, jobIds);
  const t = totals(allShifts, jobs, allExtras);

  // Per-day earnings for the dots
  const dayTotals = (d: string) => {
    const s = allShifts.filter((x) => x.date === d), e = allExtras.filter((x) => x.date === d);
    return { ...totals(s, jobs, e), any: s.length + e.length > 0, comm: e.length > 0 };
  };

  const list = day ? allShifts.filter((s) => s.date === day) : allShifts;
  const ex = day ? allExtras.filter((e) => e.date === day) : allExtras;
  const shown = day ? dayTotals(day) : t;

  const move = (dir: number) => {
    setDay(null);
    if (view === 'week') setRef(addDays(from, 7 * dir));
    else { const d = fromISO(from); setRef(toISO(new Date(d.getFullYear(), d.getMonth() + dir, 1))); }
  };
  const pick = (d: string) => setDay(day === d ? null : d);
  const saveC = () => { if (!num(c.amount)) return; upsert('extras', { id: uid(), jobId: c.jobId || jobs[0]?.id, date: c.date, amount: num(c.amount), note: c.note || 'Commission' }); setOpen(false); setC({ ...c, amount: '' }); };
  const hasHourly = jobs.some((j) => j.payType === 'hourly');

  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const lead = (fromISO(from).getDay() + 6) % 7;
  const title = view === 'week' ? fmtRange(from, to) : `${MONTHS[fromISO(from).getMonth()]} ${fromISO(from).getFullYear()}`;
  const dayLabel = day ? `${DAY_LONG[fromISO(day).getDay()]} ${fromISO(day).getDate()} ${MONTHS[fromISO(day).getMonth()]}` : '';

  const dayCell = (d: string, big: boolean) => {
    const dt = dayTotals(d);
    const cls = ['dot-day', dt.any ? 'earned' : '', d === today() ? 'today' : '', d === day ? 'picked' : '', d > today() ? 'future' : ''].join(' ');
    const label = `${DAY_LONG[fromISO(d).getDay()]} ${fromISO(d).getDate()}${dt.any ? `, ${hrs(dt.hours)}, ${rand(dt.total)}` : ', nothing logged'}`;
    return (
      <button key={d} type="button" className={cls} onClick={() => pick(d)} aria-pressed={d === day} aria-label={label}>
        {big && <span className="dot-dow">{DOW[(fromISO(d).getDay() + 6) % 7]}</span>}
        <span className="dot-circle">{fromISO(d).getDate()}{dt.comm && <i className="dot-comm" />}</span>
        <span className="dot-amt">{dt.any ? short(dt.total) : ' '}</span>
      </button>
    );
  };

  return (
    <main className="screen">
      <div className="topbar">
        <h1>Hours</h1>
        <button className="btn btn--sm" onClick={() => nav('/hours/export')}><Icon name="printer" size={18} /> Timesheet</button>
      </div>

      <Chips<View> label="View" value={view} onChange={(v) => { setView(v); setDay(null); }} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
      {jobs.length > 1 && (
        <Chips label="Filter by job" value={job} onChange={setJob} options={[{ value: 'all', label: 'All jobs' }, ...jobs.map((j) => ({ value: j.id, label: j.name }))]} />
      )}

      <div className="card" style={{ gap: 12 }}>
        <div className="row row--between">
          <button className="btn btn--ghost btn--sm" aria-label={`Previous ${view}`} onClick={() => move(-1)}><Icon name="left" /></button>
          <strong>{title}</strong>
          <button className="btn btn--ghost btn--sm" aria-label={`Next ${view}`} onClick={() => move(1)}><Icon name="right" /></button>
        </div>
        {view === 'week' ? (
          <div className="dots dots--week">{days.map((d) => dayCell(d, true))}</div>
        ) : (
          <div className="dots dots--month">
            {DOW.map((d) => <span key={d} className="dot-dow">{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
            {days.map((d) => dayCell(d, false))}
          </div>
        )}
        <div className="row tiny muted" style={{ gap: 14 }}>
          <span className="row" style={{ gap: 6 }}><i className="legend legend--earned" /> Worked</span>
          <span className="row" style={{ gap: 6 }}><i className="legend legend--comm" /> Commission</span>
          <span>Tap a day for details</span>
        </div>
      </div>

      <div className="card card--soft" style={{ gap: 4 }}>
        <div className="row row--between"><span>{hrs(shown.hours)} worked</span><strong className="money">{rand(shown.pay)}</strong></div>
        {shown.commission > 0 && <div className="row row--between"><span>Commission</span><strong className="money">{rand(shown.commission)}</strong></div>}
        <div className="row row--between"><strong>{day ? dayLabel : view === 'week' ? 'This week' : 'This month'}</strong><strong className="money">{rand(shown.total)}</strong></div>
      </div>

      {day && (
        <div className="row row--between">
          <h3>{dayLabel}</h3>
          <button className="link" onClick={() => setDay(null)}>Show whole {view}</button>
        </div>
      )}

      {list.length === 0 && ex.length === 0 ? (
        day ? (
          <div className="card stack center">
            <p className="muted">Nothing logged on this day.</p>
            <button className="btn btn--sm" onClick={() => nav('/hours/new')}><Icon name="plus" size={18} /> Log hours</button>
          </div>
        ) : (
          <Empty pose="clocking" title={`No hours this ${view}`}>
            <p className="muted">{hasHourly ? 'Log a shift and it counts towards your budget straight away.' : 'Add an hourly job in Settings to track hours.'}</p>
          </Empty>
        )
      ) : (
        <EntryList list={list} ex={ex} grouped={!day} onOpen={(id) => nav(`/hours/${id}`)} onRemoveExtra={(id) => remove('extras', id)} />
      )}

      <button className="btn btn--primary btn--block" onClick={() => nav('/hours/new')}><Icon name="plus" size={18} /> Log hours</button>
      <button className="btn btn--block" onClick={() => { if (day) setC({ ...c, date: day }); setOpen(true); }}><Icon name="plus" size={18} /> Add commission or tips</button>
      <button className="btn btn--block" onClick={() => nav('/hours/export')}><Icon name="printer" size={18} /> Export timesheet (PDF)</button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Add commission">
        {jobs.length > 1 && <Chips label="Job" value={c.jobId || jobs[0].id} onChange={(v) => setC({ ...c, jobId: v })} options={jobs.map((j) => ({ value: j.id, label: j.name }))} />}
        <Field label="Amount (R)"><input autoFocus inputMode="decimal" value={c.amount} onChange={(e) => setC({ ...c, amount: e.target.value })} placeholder="150" /></Field>
        <DateField label="Date" value={c.date} onChange={(v) => setC({ ...c, date: v })} />
        <Field label="For"><input value={c.note} onChange={(e) => setC({ ...c, note: e.target.value })} /></Field>
        <button className="btn btn--primary btn--block" onClick={saveC}>Add</button>
      </Sheet>
    </main>
  );
}

/** Shifts + commission, grouped under a header per day (with that day's total) */
function EntryList({ list, ex, grouped, onOpen, onRemoveExtra }: { list: Shift[]; ex: Extra[]; grouped: boolean; onOpen: (id: string) => void; onRemoveExtra: (id: string) => void }) {
  const { jobs } = useStore();
  const dates = [...new Set([...list.map((s) => s.date), ...ex.map((e) => e.date)])].sort();
  return (
    <div className="card" style={{ gap: 12 }}>
      {dates.map((d, i) => {
        const s = list.filter((x) => x.date === d), e = ex.filter((x) => x.date === d);
        const tt = totals(s, jobs, e);
        return (
          <div key={d} className="stack" style={{ gap: 10 }}>
            {i > 0 && <div className="divider" />}
            {grouped && (
              <div className="row row--between small">
                <strong>{DAY_LONG[fromISO(d).getDay()]} {fromISO(d).getDate()} {MONTHS[fromISO(d).getMonth()].slice(0, 3)}</strong>
                <strong className="money muted">{rand(tt.total)}</strong>
              </div>
            )}
            {s.map((x) => {
              const j = jobs.find((y) => y.id === x.jobId);
              return (
                <button key={x.id} className="row card--tap" style={{ background: 'none', border: 0, padding: 0, gap: 12 }} onClick={() => onOpen(x.id)}>
                  <span className="entry-chip">{dayName(x.date)}<br />{fromISO(x.date).getDate()}</span>
                  <span className="grow stack" style={{ gap: 0 }}>
                    <strong>{j?.name ?? 'Job'}</strong>
                    <span className="small muted">{x.start} – {x.end}{x.breakMin ? ` · ${x.breakMin} min break` : ''} · {hrs(shiftHours(x))}</span>
                  </span>
                  <strong className="money">{rand(shiftPay(x, jobs))}</strong>
                </button>
              );
            })}
            {e.map((x) => (
              <div key={x.id} className="row" style={{ gap: 12 }}>
                <span className="entry-chip entry-chip--comm">{dayName(x.date)}<br />{fromISO(x.date).getDate()}</span>
                <span className="grow stack" style={{ gap: 0 }}><strong>{x.note}</strong><span className="small muted">Commission · {jobs.find((j) => j.id === x.jobId)?.name}</span></span>
                <strong className="money">+{rand(x.amount)}</strong>
                <button className="btn btn--ghost btn--sm" aria-label={`Delete ${x.note}`} onClick={() => onRemoveExtra(x.id)}><Icon name="trash" size={18} /></button>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
