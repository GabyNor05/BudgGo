import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import type { Shift } from '../lib/types';
import { shiftHours } from '../lib/calc';
import { hrs, num, rand, uid } from '../lib/money';
import { addDays, today } from '../lib/dates';
import { Back, Chips, Field, Icon } from '../components/ui';

export default function ShiftForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const { jobs, shifts, upsert, remove } = useStore();
  const hourly = jobs.filter((j) => j.payType === 'hourly');
  const existing = shifts.find((s) => s.id === id);
  // Default to the last shift's job and times — most shifts repeat
  const last = [...shifts].sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start))[0];
  const [s, setS] = useState<Shift>(
    existing ?? { id: uid(), jobId: last?.jobId ?? hourly[0]?.id ?? jobs[0]?.id ?? '', date: today(), start: last?.start ?? '08:00', end: last?.end ?? '13:00', breakMin: last?.breakMin ?? 0, note: '' }
  );
  const set = (p: Partial<Shift>) => setS({ ...s, ...p });
  const job = jobs.find((j) => j.id === s.jobId);
  const h = shiftHours(s);

  const save = (again = false) => {
    upsert('shifts', s);
    if (again) setS({ ...s, id: uid(), date: addDays(s.date, 1) });
    else nav('/hours');
  };

  return (
    <main className="screen screen--plain">
      <Back to="/hours" label="Hours" />
      <h1>{existing ? 'Edit shift' : 'Log a shift'}</h1>

      {jobs.length > 1 && <Chips label="Job" value={s.jobId} onChange={(v) => set({ jobId: v })} options={jobs.map((j) => ({ value: j.id, label: j.name }))} />}

      <Field label="Date"><input type="date" value={s.date} onChange={(e) => set({ date: e.target.value })} /></Field>
      <div className="fields">
        <Field label="Start"><input type="time" value={s.start} onChange={(e) => set({ start: e.target.value })} /></Field>
        <Field label="End"><input type="time" value={s.end} onChange={(e) => set({ end: e.target.value })} /></Field>
      </div>
      <Field label="Unpaid break (minutes)"><input inputMode="numeric" value={s.breakMin || ''} placeholder="0" onChange={(e) => set({ breakMin: num(e.target.value) })} /></Field>
      <Field label="Note (optional)"><input value={s.note ?? ''} onChange={(e) => set({ note: e.target.value })} placeholder="Covered for Sam" /></Field>

      <div className="card card--soft row row--between" style={{ flexDirection: 'row' }}>
        <span>{hrs(h)}</span>
        <strong className="money">{job?.payType === 'hourly' ? rand(h * job.rate) : 'Salary job'}</strong>
      </div>

      <button className="btn btn--primary btn--block" disabled={!s.jobId || h <= 0} onClick={() => save()}>Save shift</button>
      {!existing && <button className="btn btn--block" disabled={!s.jobId || h <= 0} onClick={() => save(true)}>Save and add next day</button>}
      {existing && <button className="btn btn--danger btn--block" onClick={() => { remove('shifts', s.id); nav('/hours'); }}><Icon name="trash" size={18} /> Delete shift</button>}
    </main>
  );
}
