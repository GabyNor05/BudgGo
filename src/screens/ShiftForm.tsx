import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import type { Shift } from '../lib/types';
import { endFrom, shiftHours, shiftPatterns } from '../lib/calc';
import { hrs, num, rand, uid } from '../lib/money';
import { addDays, fromISO, monthEnd, monthStart, today, toISO } from '../lib/dates';
import { Back, Chips, DateField, Field, Icon, useToast } from '../components/ui';

type Mode = 'one' | 'many';
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_LONG = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function ShiftForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const { jobs, shifts, extras, upsert, remove, addMany } = useStore();
  const [toast, say] = useToast();
  const existing = shifts.find((s) => s.id === id);
  const last = [...shifts].sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start))[0];
  const firstJob = jobs.find((j) => j.payType === 'hourly') ?? jobs[0];

  const [mode, setMode] = useState<Mode>('one');
  const [jobId, setJobId] = useState(existing?.jobId ?? last?.jobId ?? firstJob?.id ?? '');
  const job = jobs.find((j) => j.id === jobId);
  const types = job?.shiftTypes ?? [];

  const initLen = existing ? shiftHours(existing) : types[0]?.hours ?? 4;
  const [date, setDate] = useState(existing?.date ?? today());
  const [start, setStart] = useState(existing?.start ?? types[0]?.start ?? last?.start ?? '08:00');
  const [length, setLength] = useState(String(Math.round(initLen * 100) / 100));
  const [breakMin, setBreakMin] = useState(existing?.breakMin ?? 0);
  const [note, setNote] = useState(existing?.note ?? '');
  const [typeId, setTypeId] = useState<string>(existing ? 'custom' : types[0]?.id ?? 'custom');
  const existingExtra = existing ? extras.find((e) => e.date === existing.date && e.jobId === existing.jobId) : undefined;
  const [commission, setCommission] = useState(existingExtra ? String(existingExtra.amount) : '');
  const [commissionNote, setCommissionNote] = useState(existingExtra?.note ?? 'Commission');

  // Several days
  const [month, setMonth] = useState(monthStart(today()));
  const [picked, setPicked] = useState<string[]>([]);

  const lenH = num(length);
  const end = endFrom(start, lenH, breakMin);
  const pay = job?.payType === 'hourly' ? lenH * job.rate : 0;
  const patterns = useMemo(() => shiftPatterns(shifts), [shifts]);

  const pickType = (tid: string) => {
    setTypeId(tid);
    const t = types.find((x) => x.id === tid);
    if (t) { setStart(t.start); setLength(String(t.hours)); }
  };
  const changeJob = (jid: string) => {
    setJobId(jid);
    const t = jobs.find((j) => j.id === jid)?.shiftTypes?.[0];
    if (t && !existing) { setTypeId(t.id); setStart(t.start); setLength(String(t.hours)); } else setTypeId('custom');
  };

  const build = (d: string, sid = uid()): Shift => ({ id: sid, jobId, date: d, start, end, breakMin, note });
  const isDup = (d: string) => shifts.some((s) => s.jobId === jobId && s.date === d && s.start === start && s.id !== existing?.id);

  const saveCommission = (d: string) => {
    if (existingExtra && !num(commission)) remove('extras', existingExtra.id);
    else if (num(commission)) upsert('extras', { id: existingExtra?.id ?? uid(), jobId, date: d, amount: num(commission), note: commissionNote || 'Commission' });
  };

  const saveOne = (again = false) => {
    upsert('shifts', build(date, existing?.id));
    saveCommission(date);
    if (again) { setDate(addDays(date, 1)); setCommission(''); say('Saved. Next day ready.'); }
    else nav('/hours');
  };

  const fresh = picked.filter((d) => !isDup(d));
  const saveMany = () => {
    addMany('shifts', fresh.map((d) => build(d)));
    say(`${fresh.length} shifts added`);
    setPicked([]);
    setTimeout(() => nav('/hours'), 600);
  };

  // Calendar for the shown month
  const first = fromISO(month);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const days: string[] = [];
  for (let d = month; d <= monthEnd(month); d = addDays(d, 1)) days.push(d);
  const toggle = (d: string) => setPicked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d].sort()));
  const allWeekday = (dow: number) => {
    const ds = days.filter((d) => fromISO(d).getDay() === dow && d <= today());
    const allOn = ds.every((d) => picked.includes(d));
    setPicked((p) => (allOn ? p.filter((d) => !ds.includes(d)) : [...new Set([...p, ...ds])].sort()));
  };
  const usePattern = (pt: (typeof patterns)[number]) => {
    setJobId(pt.jobId); setStart(pt.start); setBreakMin(pt.breakMin); setTypeId('custom');
    setLength(String(Math.round(shiftHours(pt) * 100) / 100));
    const ds = days.filter((d) => fromISO(d).getDay() === pt.dow && d <= today());
    setPicked((p) => [...new Set([...p, ...ds])].sort());
  };

  const shiftFields = (
    <>
      {jobs.length > 1 && <Chips label="Job" value={jobId} onChange={changeJob} options={jobs.map((j) => ({ value: j.id, label: j.name }))} />}

      <span className="eyebrow">Shift</span>
      {types.length ? (
        <Chips label="Shift type" value={typeId} onChange={pickType}
          options={[...types.map((t) => ({ value: t.id, label: `${t.hours} h · from ${t.start}` })), { value: 'custom', label: 'Custom' }]} />
      ) : (
        <p className="small muted">Tip: add your usual shifts (like 4 h from 08:00) to this job in <Link to="/settings">Settings</Link>, then logging is one tap.</p>
      )}
      <div className="fields">
        <Field label="Start"><input type="time" value={start} onChange={(e) => { setStart(e.target.value); setTypeId('custom'); }} /></Field>
        <Field label="Hours worked"><input inputMode="decimal" value={length} onChange={(e) => { setLength(e.target.value); setTypeId('custom'); }} /></Field>
      </div>
      <Field label="Unpaid break (minutes)"><input inputMode="numeric" value={breakMin || ''} placeholder="0" onChange={(e) => setBreakMin(num(e.target.value))} /></Field>
      <div className="card card--soft row row--between" style={{ flexDirection: 'row' }}>
        <span>{start} – {end} · {hrs(lenH)}</span>
        <strong className="money">{job?.payType === 'hourly' ? rand(pay) : 'Salary job'}</strong>
      </div>
    </>
  );

  return (
    <main className="screen screen--plain">
      <Back to="/hours" label="Hours" />
      <h1>{existing ? 'Edit shift' : 'Log hours'}</h1>

      {!existing && <Chips<Mode> label="How many days" value={mode} onChange={setMode} options={[{ value: 'one', label: 'One day' }, { value: 'many', label: 'Several days' }]} />}

      {mode === 'one' ? (
        <>
          <DateField label="Date" value={date} onChange={setDate} />
          {shiftFields}
          <details className="card" open={!!existingExtra}>
            <summary style={{ fontWeight: 700, cursor: 'pointer' }}>Commission or tips on this day</summary>
            <div className="fields" style={{ marginTop: 8 }}>
              <Field label="Amount (R)"><input inputMode="decimal" value={commission} placeholder="150" onChange={(e) => setCommission(e.target.value)} /></Field>
              <Field label="For"><input value={commissionNote} onChange={(e) => setCommissionNote(e.target.value)} placeholder="Google reviews" /></Field>
            </div>
          </details>
          <Field label="Note (optional)"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Covered for Sam" /></Field>
          {isDup(date) && <p className="small alert">You already have a {job?.name} shift starting {start} on this day.</p>}
          <button className="btn btn--primary btn--block" disabled={!jobId || lenH <= 0} onClick={() => saveOne()}>Save shift</button>
          {!existing && <button className="btn btn--block" disabled={!jobId || lenH <= 0} onClick={() => saveOne(true)}>Save and add next day</button>}
          {existing && <button className="btn btn--danger btn--block" onClick={() => { remove('shifts', existing.id); nav('/hours'); }}><Icon name="trash" size={18} /> Delete shift</button>}
        </>
      ) : (
        <>
          <p className="small muted">Catching up? Set the shift once, then tap every day you worked it.</p>

          {patterns.length > 0 && (
            <>
              <span className="eyebrow">Your repeating shifts</span>
              <div className="chips">
                {patterns.map((pt, i) => (
                  <button key={i} type="button" className="chip" onClick={() => usePattern(pt)}>
                    {DOW_LONG[pt.dow]} · {pt.start}–{pt.end}{jobs.length > 1 ? ` · ${jobs.find((j) => j.id === pt.jobId)?.name}` : ''}
                  </button>
                ))}
              </div>
            </>
          )}

          {shiftFields}

          <div className="card" style={{ gap: 10 }}>
            <div className="row row--between">
              <button className="btn btn--ghost btn--sm" aria-label="Previous month" onClick={() => { const d = fromISO(month); setMonth(toISO(new Date(d.getFullYear(), d.getMonth() - 1, 1))); }}><Icon name="left" /></button>
              <strong>{MONTHS[first.getMonth()]} {first.getFullYear()}</strong>
              <button className="btn btn--ghost btn--sm" aria-label="Next month" onClick={() => { const d = fromISO(month); setMonth(toISO(new Date(d.getFullYear(), d.getMonth() + 1, 1))); }}><Icon name="right" /></button>
            </div>
            <div className="cal" role="group" aria-label="Pick days">
              {[1, 2, 3, 4, 5, 6, 0].map((dow) => (
                <button key={dow} type="button" className="cal-head" onClick={() => allWeekday(dow)} aria-label={`Select all ${DOW_LONG[dow]} so far this month`}>{DOW[dow]}</button>
              ))}
              {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
              {days.map((d) => {
                const on = picked.includes(d);
                const has = shifts.some((s) => s.date === d && s.jobId === jobId);
                return (
                  <button key={d} type="button" className={`cal-day ${on ? 'on' : ''} ${has ? 'has' : ''}`} aria-pressed={on} onClick={() => toggle(d)}
                    aria-label={`${d}${has ? ', already has a shift' : ''}`}>
                    {fromISO(d).getDate()}
                  </button>
                );
              })}
            </div>
            <span className="tiny muted">Tap a weekday name to select all of those days so far this month. A dot means a shift is already logged.</span>
          </div>

          {picked.length > 0 && (
            <div className="card card--soft row row--between" style={{ flexDirection: 'row' }}>
              <span>{fresh.length} day{fresh.length === 1 ? '' : 's'} · {hrs(fresh.length * lenH)}<br /><span className="small muted">{fresh.map((d) => `${DOW[fromISO(d).getDay()]} ${fromISO(d).getDate()}`).join(', ')}</span></span>
              <strong className="money">{rand(fresh.length * pay)}</strong>
            </div>
          )}
          {picked.length !== fresh.length && <p className="small muted">{picked.length - fresh.length} day(s) skipped: that shift is already logged.</p>}
          <button className="btn btn--primary btn--block" disabled={!jobId || lenH <= 0 || !fresh.length} onClick={saveMany}>
            Add {fresh.length || ''} shift{fresh.length === 1 ? '' : 's'}
          </button>
          {picked.length > 0 && <button className="link" onClick={() => setPicked([])}>Clear selection</button>}
        </>
      )}
      {toast}
    </main>
  );
}
