import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { extrasIn, shiftHours, shiftPay, shiftsIn, totals } from '../lib/calc';
import { addDays, dayName, fmtRange, fromISO, today, weekEnd, weekStart } from '../lib/dates';
import { hrs, num, rand, uid } from '../lib/money';
import { Chips, Empty, Field, Icon, Sheet } from '../components/ui';

export default function Hours() {
  const nav = useNavigate();
  const { jobs, shifts, extras, upsert, remove } = useStore();
  const [open, setOpen] = useState(false);
  const [c, setC] = useState({ jobId: '', date: today(), amount: '', note: 'Google reviews' });
  const [ref, setRef] = useState(today());
  const [job, setJob] = useState<string>('all');
  const from = weekStart(ref), to = weekEnd(ref);
  const list = shiftsIn(shifts, from, to, job === 'all' ? [] : [job]);
  const ex = extrasIn(extras, from, to, job === 'all' ? [] : [job]);
  const t = totals(list, jobs, ex);
  const saveC = () => { if (!num(c.amount)) return; upsert('extras', { id: uid(), jobId: c.jobId || jobs[0]?.id, date: c.date, amount: num(c.amount), note: c.note || 'Commission' }); setOpen(false); setC({ ...c, amount: '' }); };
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

      {list.length === 0 && ex.length === 0 ? (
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
          {ex.map((e) => (
            <div key={e.id} className="row" style={{ gap: 12 }}>
              <span style={{ background: 'var(--melon)', borderRadius: 10, width: 56, minHeight: 48, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13, textAlign: 'center' }}>{dayName(e.date)}<br />{fromISO(e.date).getDate()}</span>
              <span className="grow stack" style={{ gap: 0 }}><strong>{e.note}</strong><span className="small muted">Commission · {jobs.find((j) => j.id === e.jobId)?.name}</span></span>
              <strong className="money">+{rand(e.amount)}</strong>
              <button className="btn btn--ghost btn--sm" aria-label={`Delete ${e.note}`} onClick={() => remove('extras', e.id)}><Icon name="trash" size={18} /></button>
            </div>
          ))}
        </div>
      )}

      <div className="card card--soft" style={{ gap: 4 }}>
        <div className="row row--between"><span>Hours</span><strong className="money">{hrs(t.hours)} · {rand(t.pay)}</strong></div>
        {t.commission > 0 && <div className="row row--between"><span>Commission</span><strong className="money">{rand(t.commission)}</strong></div>}
        <div className="row row--between"><strong>This week</strong><strong className="money">{rand(t.total)}</strong></div>
      </div>

      <button className="btn btn--primary btn--block" onClick={() => nav('/hours/new')}><Icon name="plus" size={18} /> Log hours</button>
      <button className="btn btn--block" onClick={() => setOpen(true)}><Icon name="plus" size={18} /> Add commission or tips</button>
      <button className="btn btn--block" onClick={() => nav('/hours/export')}><Icon name="printer" size={18} /> Export timesheet (PDF)</button>
      <p className="small muted center">Print it, save it as a PDF, or send it to your manager.</p>
      <Sheet open={open} onClose={() => setOpen(false)} title="Add commission">
        {jobs.length > 1 && <Chips label="Job" value={c.jobId || jobs[0].id} onChange={(v) => setC({ ...c, jobId: v })} options={jobs.map((j) => ({ value: j.id, label: j.name }))} />}
        <div className="fields">
          <Field label="Amount (R)"><input autoFocus inputMode="decimal" value={c.amount} onChange={(e) => setC({ ...c, amount: e.target.value })} placeholder="150" /></Field>
          <Field label="Date"><input type="date" value={c.date} onChange={(e) => setC({ ...c, date: e.target.value })} /></Field>
        </div>
        <Field label="For"><input value={c.note} onChange={(e) => setC({ ...c, note: e.target.value })} /></Field>
        <button className="btn btn--primary btn--block" onClick={saveC}>Add</button>
      </Sheet>
    </main>
  );
}
