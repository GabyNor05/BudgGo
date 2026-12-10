import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import type { Period, Template } from '../lib/types';
import { Back, Chips, DateField, Field } from '../components/ui';
import { periodRange } from './PrintTimesheet';
import { extrasIn, shiftsIn, totals } from '../lib/calc';
import { fmtRange } from '../lib/dates';
import { hrs, rand } from '../lib/money';
import { toCSV, download } from '../lib/csv';

export default function ExportTimesheet() {
  const nav = useNavigate();
  const { exportPrefs: p, setExportPrefs: set, jobs, shifts, extras, profile } = useStore();
  const [from, to] = periodRange(p, shifts);
  const list = shiftsIn(shifts, from, to, p.jobIds);
  const ex = extrasIn(extras, from, to, p.jobIds);
  const t = totals(list, jobs, ex);
  const toggleJob = (id: string) => set({ jobIds: p.jobIds.includes(id) ? p.jobIds.filter((x) => x !== id) : [...p.jobIds, id] });

  const csv = () => download(`timesheet-${from}-to-${to}.csv`, toCSV(list, jobs, profile.name, ex), 'text/csv');

  return (
    <main className="screen screen--plain">
      <Back to="/hours" label="Hours" />
      <h1>Export timesheet</h1>

      <span className="eyebrow">Period</span>
      <Chips<Period> label="Period" value={p.period} onChange={(v) => set({ period: v })}
        options={[{ value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }, { value: 'custom', label: 'Custom dates' }, { value: 'all', label: 'Everything' }]} />
      {p.period === 'custom' && (
        <>
          <DateField label="From" value={p.from} onChange={(v) => set({ from: v })} />
          <DateField label="To" value={p.to} onChange={(v) => set({ to: v })} />
        </>
      )}

      {jobs.length > 1 && (
        <>
          <span className="eyebrow">Jobs</span>
          <Chips label="Jobs" value={p.jobIds.length ? p.jobIds : ['__all']} onChange={(v) => (v === '__all' ? set({ jobIds: [] }) : toggleJob(v))}
            options={[...jobs.map((j) => ({ value: j.id, label: j.name })), { value: '__all', label: 'All jobs' }]} />
        </>
      )}

      <span className="eyebrow">Include</span>
      <div className="stack" style={{ gap: 0 }}>
        <label className="check"><input type="checkbox" checked={p.includeTimes} onChange={(e) => set({ includeTimes: e.target.checked })} /> Start and end times</label>
        {p.includeTimes && <label className="check"><input type="checkbox" checked={p.includeBreaks !== false} onChange={(e) => set({ includeBreaks: e.target.checked })} /> Breaks {!list.some((s) => s.breakMin > 0) && <span className="small muted">(none this period, so it's hidden)</span>}</label>}
        <label className="check"><input type="checkbox" checked={p.includeEarnings} onChange={(e) => set({ includeEarnings: e.target.checked })} /> Amounts (commission and totals)</label>
        <label className="check"><input type="checkbox" checked={p.signature} onChange={(e) => set({ signature: e.target.checked })} /> Signature lines (you + manager)</label>
        <label className="check"><input type="checkbox" checked={p.logo} onChange={(e) => set({ logo: e.target.checked })} /> Show BudgGo logo</label>
      </div>
      <Field label="Manager's name (optional)"><input value={p.managerName} onChange={(e) => set({ managerName: e.target.value })} placeholder="Joanne" /></Field>

      <span className="eyebrow">Template</span>
      <Chips<Template> label="Template" value={p.template} onChange={(v) => set({ template: v })}
        options={[{ value: 'classic', label: 'Classic' }, { value: 'minimal', label: 'Minimal' }, { value: 'banded', label: 'Banded' }, { value: 'grid', label: 'Weekly grid' }]} />

      <div className="card card--soft">
        <strong>{fmtRange(from, to)}</strong>
        <span className="small muted">{hrs(t.hours)} · {rand(t.pay)}{t.commission ? ` + ${rand(t.commission)} commission` : ''} = <b>{rand(t.total)}</b></span>
      </div>

      <button className="btn btn--primary btn--block" disabled={!list.length && !ex.length} onClick={() => nav('/print')}>Preview and print / save PDF</button>
      <button className="btn btn--block" disabled={!list.length && !ex.length} onClick={csv}>Download CSV (spreadsheet)</button>
      <p className="small muted">We'll remember these choices for next time.</p>
    </main>
  );
}
