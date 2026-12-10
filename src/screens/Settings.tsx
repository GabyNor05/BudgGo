import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type State } from '../lib/store';
import { BillsEditor, JobEditor, blankJob } from '../components/editors';
import { Back, Chips, Field, Icon, useToast } from '../components/ui';
import { download } from '../lib/csv';
import { today } from '../lib/dates';
import type { Profile } from '../lib/types';

export default function Settings() {
  const s = useStore();
  const nav = useNavigate();
  const file = useRef<HTMLInputElement>(null);
  const [toast, say] = useToast();

  const backup = () => {
    const { profile, jobs, shifts, bills, pots, goals, debts, spends, decisions, exportPrefs } = useStore.getState();
    download(`budggo-backup-${today()}.json`, JSON.stringify({ profile, jobs, shifts, bills, pots, goals, debts, spends, decisions, exportPrefs }, null, 2), 'application/json');
    say('Backup downloaded');
  };
  const restore = async (f: File) => {
    try { s.importAll(JSON.parse(await f.text()) as Partial<State>); say('Restored'); } catch { say("That file couldn't be read"); }
  };

  return (
    <main className="screen">
      <Back to="/" label="Home" />
      <h1>Settings</h1>

      <Field label="Your name"><input value={s.profile.name} onChange={(e) => s.setProfile({ name: e.target.value })} /></Field>

      <h3>Income sources</h3>
      {s.jobs.map((j) => (
        <JobEditor key={j.id} job={j} onChange={(nj) => s.upsert('jobs', nj)} onRemove={s.jobs.length > 1 ? () => confirm(`Remove ${j.name}? Its shifts stay in your history.`) && s.remove('jobs', j.id) : undefined} />
      ))}
      <button className="btn btn--block" onClick={() => s.upsert('jobs', blankJob())}><Icon name="plus" size={18} /> Add income source</button>

      <h3>Monthly bills</h3>
      <BillsEditor bills={s.bills} onChange={(bills) => { s.bills.forEach((b) => s.remove('bills', b.id)); bills.forEach((b) => s.upsert('bills', b)); }} />

      <h3>How Budgie talks to you</h3>
      <Chips<Profile['reminderTone']> label="Reminder tone" value={s.profile.reminderTone} onChange={(v) => s.setProfile({ reminderTone: v })}
        options={[{ value: 'gentle', label: 'Gentle' }, { value: 'facts', label: 'Just the facts' }, { value: 'tough', label: 'Tough love' }, { value: 'off', label: 'No reminders' }]} />

      <h3>Your data</h3>
      <p className="small muted">Everything is stored on this device only. Download a backup now and then, especially before changing phones.</p>
      <button className="btn btn--block" onClick={backup}><Icon name="download" size={18} /> Download backup</button>
      <button className="btn btn--block" onClick={() => file.current?.click()}>Restore from backup</button>
      <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} />
      <button className="btn btn--danger btn--block" onClick={() => { if (confirm('Delete everything on this device? This cannot be undone.')) { s.resetAll(); nav('/welcome'); } }}>Delete all my data</button>

      <p className="tiny muted center">BudgGo · v0.1 (PWA preview)</p>
      {toast}
    </main>
  );
}
