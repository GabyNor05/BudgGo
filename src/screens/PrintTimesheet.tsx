import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import type { ExportPrefs, Job, Shift } from '../lib/types';
import { shiftHours, shiftPay, shiftsIn, totals } from '../lib/calc';
import { addDays, dayName, fmtDay, fmtLong, fmtRange, fmtShort, monthEnd, monthStart, today, weekEnd, weekStart } from '../lib/dates';
import { rand } from '../lib/money';
import logoSrc from '../budgie/art/primary.svg';

export const periodRange = (p: ExportPrefs, shifts: Shift[] = []): [string, string] => {
  const t = today();
  if (p.period === 'week') return [weekStart(t), weekEnd(t)];
  if (p.period === 'month') return [monthStart(t), monthEnd(t)];
  if (p.period === 'custom') return [p.from, p.to];
  const dates = shifts.map((s) => s.date).sort();
  return [dates[0] ?? t, dates[dates.length - 1] ?? t];
};

const fixed = (n: number) => { const r = Math.round(n * 100) / 100; return Number.isInteger(r) ? r.toFixed(1) : String(r); };

function Logo({ dark }: { dark?: boolean }) {
  return (
    <div className="ts-logo">
      <img src={logoSrc} alt="" />
      <span style={{ color: dark ? '#fff' : 'var(--ink)' }}>BudgGo</span>
    </div>
  );
}

function Table({ list, jobs, p, showJob }: { list: Shift[]; jobs: Job[]; p: ExportPrefs; showJob: boolean }) {
  return (
    <table className="ts-table">
      <thead>
        <tr>
          <th>Date</th>
          {showJob && <th>Job</th>}
          {p.includeTimes && <><th>Start</th><th>End</th><th>Break</th></>}
          <th className="r">Hours</th>
          {p.includeEarnings && <th className="r">Amount</th>}
        </tr>
      </thead>
      <tbody>
        {list.map((s) => (
          <tr key={s.id}>
            <td>{fmtDay(s.date)}</td>
            {showJob && <td>{jobs.find((j) => j.id === s.jobId)?.name}</td>}
            {p.includeTimes && <><td>{s.start}</td><td>{s.end}</td><td>{s.breakMin ? `${s.breakMin} min` : '–'}</td></>}
            <td className="r">{fixed(shiftHours(s))}</td>
            {p.includeEarnings && <td className="r">{rand(shiftPay(s, jobs), true)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Signatures({ p, manager }: { p: ExportPrefs; manager: string }) {
  if (!p.signature) return null;
  return (
    <div className="ts-sign">
      <div><span /> <small>Employee signature</small></div>
      <div><span /> <small>Date</small></div>
      <div><span /> <small>{manager ? `${manager} (manager)` : 'Manager signature'}</small></div>
      <div><span /> <small>Date</small></div>
    </div>
  );
}

function Footer() {
  return (
    <div className="ts-footer">
      <span>Made with BudgGo</span>
      <span>Generated {fmtLong(today())}</span>
      {/* Hidden marker: picked up by text extraction / search, invisible on paper */}
      <span className="ts-hidden">Created with BudgGo · budggo.app</span>
    </div>
  );
}

export default function PrintTimesheet() {
  const nav = useNavigate();
  const { exportPrefs: p, jobs, shifts, profile } = useStore();
  const [from, to] = periodRange(p, shifts);
  const list = shiftsIn(shifts, from, to, p.jobIds);
  const t = totals(list, jobs);
  const usedJobs = jobs.filter((j) => list.some((s) => s.jobId === j.id));
  const showJob = usedJobs.length > 1;
  const jobLabel = usedJobs.map((j) => j.name).join(' & ') || 'All jobs';
  const rateLabel = usedJobs.filter((j) => j.payType === 'hourly').map((j) => `R${j.rate}/h`).join(' · ');
  const name = profile.name || 'Name';

  useEffect(() => {
    const prev = document.title;
    document.title = `Timesheet – ${name} – ${fmtRange(from, to)}`; // becomes the PDF file name
    const meta = document.createElement('meta'); meta.name = 'generator'; meta.content = 'BudgGo'; document.head.appendChild(meta);
    return () => { document.title = prev; meta.remove(); };
  }, [name, from, to]);

  const header = (
    <>
      <div className="ts-top">
        {p.logo ? <Logo /> : <span />}
        <div className="ts-title"><h1>Timesheet</h1><span>{fmtRange(from, to)}</span></div>
      </div>
      <div className="ts-info">
        <div><small>Name</small><b>{name}</b></div>
        <div><small>Job</small><b>{jobLabel}</b></div>
        {rateLabel && p.includeEarnings && <div><small>Rate</small><b>{rateLabel}</b></div>}
        <div><small>Manager</small><b>{p.managerName || '—'}</b></div>
      </div>
    </>
  );
  const total = (
    <div className="ts-total"><span>Total</span><b>{fixed(t.hours)} h{p.includeEarnings ? `  ·  ${rand(t.pay, true)}` : ''}</b></div>
  );

  let page;
  if (p.template === 'minimal') {
    page = (
      <div className="ts-page ts-minimal">
        <div className="ts-top">
          <div><h1>Hours · {fmtRange(from, to)}</h1><span className="ts-sub">{name} · {jobLabel}{rateLabel && p.includeEarnings ? ` · ${rateLabel}` : ''}</span></div>
          {p.logo && <Logo />}
        </div>
        <Table list={list} jobs={jobs} p={p} showJob={showJob} />
        <div className="ts-grow" />
        <div className="ts-bigtotals">
          <div><small>Total hours</small><b>{fixed(t.hours)}</b></div>
          {p.includeEarnings && <div><small>Total earned</small><b>{rand(t.pay)}</b></div>}
        </div>
        <Signatures p={p} manager={p.managerName} />
        <Footer />
      </div>
    );
  } else if (p.template === 'banded') {
    page = (
      <div className="ts-page ts-banded">
        <div className="ts-band">
          <div><h1>Timesheet</h1><span>{jobLabel} · {fmtRange(from, to)}</span></div>
          {p.logo && <Logo dark />}
        </div>
        <div className="ts-strip">
          <div><small>Employee</small><b>{name}</b></div>
          {rateLabel && p.includeEarnings && <div><small>Rate</small><b>{rateLabel}</b></div>}
          <div><small>Shifts</small><b>{list.length}</b></div>
          <div><small>Total</small><b>{fixed(t.hours)} h{p.includeEarnings ? ` · ${rand(t.pay)}` : ''}</b></div>
        </div>
        <div className="ts-body">
          <Table list={list} jobs={jobs} p={p} showJob={showJob} />
          <div className="ts-grow" />
          {p.signature && (
            <div className="ts-approve">
              <label><span className="ts-box" /> I confirm these hours are correct</label>
              <Signatures p={p} manager={p.managerName} />
            </div>
          )}
          <Footer />
        </div>
      </div>
    );
  } else if (p.template === 'grid') {
    const weeks: string[] = [];
    for (let w = weekStart(from); w <= to; w = addDays(w, 7)) weeks.push(w);
    page = (
      <div className="ts-page ts-grid">
        {header}
        <div className="ts-tiles">
          <div><small>Total hours</small><b>{fixed(t.hours)}</b></div>
          {p.includeEarnings && <div className="melon"><small>Total earned</small><b>{rand(t.pay)}</b></div>}
          <div><small>Shifts</small><b>{list.length}</b></div>
        </div>
        <table className="ts-week">
          <thead><tr><th>Week</th>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <th key={d}>{d}</th>)}<th className="r">Hours</th></tr></thead>
          <tbody>
            {weeks.map((w) => {
              const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(w, i));
              const hs = days.map((d) => list.filter((s) => s.date === d).reduce((a, s) => a + shiftHours(s), 0));
              return (
                <tr key={w}>
                  <td>{fmtShort(w)}</td>
                  {hs.map((h, i) => <td key={i} className={h ? 'on' : ''}>{h ? `${fixed(h)} h` : '–'}</td>)}
                  <td className="r"><b>{hs.some(Boolean) ? fixed(hs.reduce((a, b) => a + b, 0)) : '–'}</b></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <h3 className="ts-h3">Shift details</h3>
        <Table list={list} jobs={jobs} p={p} showJob={showJob} />
        <div className="ts-grow" />
        <Signatures p={p} manager={p.managerName} />
        <Footer />
      </div>
    );
  } else {
    page = (
      <div className="ts-page ts-classic">
        {header}
        <Table list={list} jobs={jobs} p={p} showJob={showJob} />
        {total}
        <div className="ts-grow" />
        <Signatures p={p} manager={p.managerName} />
        <Footer />
      </div>
    );
  }

  return (
    <div className="ts-wrap">
      <div className="ts-toolbar no-print">
        <button className="btn btn--sm" onClick={() => nav('/hours/export')}>‹ Options</button>
        <button className="btn btn--primary btn--sm" onClick={() => window.print()}>Print / Save as PDF</button>
      </div>
      <p className="no-print small muted center" style={{ padding: '0 16px 12px' }}>On your phone, choose <b>Save as PDF</b> in the print screen, then share it to your manager. Days: {dayName(from)} {fmtShort(from)} to {dayName(to)} {fmtShort(to)}.</p>
      {page}
    </div>
  );
}
