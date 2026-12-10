import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { shiftHours, shiftPay, shiftsIn, totals } from '../lib/calc';
import { addDays, dayName, fmtRange, fromISO, today, weekEnd, weekStart } from '../lib/dates';
import { hrs, rand } from '../lib/money';
import { Chips, Empty, Icon } from '../components/ui';

export default function Hours() {
  const nav = useNavigate();
  const { jobs, shifts } = useStore();
  const [ref, setRef] = useState(today());
  const [job, setJob] = useState<string>('all');
  const from = weekStart(ref), to = weekEnd(ref);
  const list = shiftsIn(shifts, from, to, job === 'all' ? [] : [job]);
  const t = totals(list, jobs);
  const hasHourly = jobs.some((j) => j.payType === 'hourly');

  return (
    <main className="screen">
      <div className="topbar">
        <h1>Hours</h1>
        <button className="btn btn--sm" onClick={() => nav('/hours/export')}><Icon name="printer" size={18} /> Timesheet</button>
      </div>

      {jobs.length > 1 && (
        <Chips label="Filter by job" value={job} onChange={setJob} options={[{ value: 'all', label: 'All' }, ...jobs.map((j) => ({ value: j.id, label: j.name }))]} />
      )}

      <div className="row row--between">
        <button className="btn btn--ghost btn--sm" aria-label="Previous week" onClick={() => setRef(addDays(from, -7))}><Icon name="left" /></button>
        <strong>{fmtRange(from, to)}</strong>
        <button className="btn btn--ghost btn--sm" aria-label="Next week" onClick={() => setRef(addDays(from, 7))}><Icon name="right" /></button>
      </div>

      {list.length === 0 ? (
        <Empty pose="clocking" title="No shifts this week">
          <p className="muted">{hasHourly ? 'Log a shift and it counts towards your budget straight away.' : 'Add an hourly job in Settings to track hours.'}</p>
        </Empty>
      ) : (
        <div className="card" style={{ gap: 14 }}>
          {list.map((s) => {
            const j = jobs.find((x) => x.id === s.jobId);
            return (
              <button key={s.id} className="row card--tap" style={{ background: 'none', border: 0, padding: 0, gap: 12 }} onClick={() => nav(`/hours/${s.id}`)}>
                <span style={{ background: 'var(--card)', borderRadius: 10, width: 56, minHeight: 48, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13, textAlign: 'center' }}>
                  {dayName(s.date)}<br />{fromISO(s.date).getDate()}
                </span>
                <span className="grow stack" style={{ gap: 0 }}>
                  <strong>{j?.name ?? 'Job'}</strong>
                  <span className="small muted">{s.start} – {s.end}{s.breakMin ? ` · ${s.breakMin} min break` : ''} · {hrs(shiftHours(s))}</span>
                </span>
                <strong className="money">{rand(shiftPay(s, jobs))}</strong>
              </button>
            );
          })}
        </div>
      )}

      <div className="card card--soft row row--between" style={{ flexDirection: 'row' }}>
        <span>This week</span>
        <strong className="money">{hrs(t.hours)} · {rand(t.pay)}</strong>
      </div>

      <button className="btn btn--primary btn--block" onClick={() => nav('/hours/new')}><Icon name="plus" size={18} /> Log a shift</button>
      <button className="btn btn--block" onClick={() => nav('/hours/export')}><Icon name="printer" size={18} /> Export timesheet (PDF)</button>
      <p className="small muted center">Print it, save it as a PDF, or send it to your manager.</p>
    </main>
  );
}
