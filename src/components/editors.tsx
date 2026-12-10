import { useState } from 'react';
import type { Bill, Job, PayType, ShiftType } from '../lib/types';
import { endFrom } from '../lib/calc';
import { num, rand, uid } from '../lib/money';
import { Chips, Field, Icon } from './ui';

export const blankJob = (): Job => ({ id: uid(), name: '', payType: 'hourly', rate: 0, monthly: 0, usualHours: 0, shiftTypes: [] });

/** Edit one income source. Used in onboarding and Settings. */
export function JobEditor({ job, onChange, onRemove }: { job: Job; onChange: (j: Job) => void; onRemove?: () => void }) {
  const set = (p: Partial<Job>) => onChange({ ...job, ...p });
  return (
    <div className="card">
      <div className="row">
        <div className="field grow" style={{ border: 0, padding: 0 }}>
          <label htmlFor={`n-${job.id}`}>Income source</label>
          <input id={`n-${job.id}`} placeholder="e.g. Reception job" value={job.name} onChange={(e) => set({ name: e.target.value })} style={{ fontWeight: 700, fontSize: 18 }} />
        </div>
        {onRemove && <button className="btn btn--ghost btn--sm" onClick={onRemove} aria-label={`Remove ${job.name || 'income source'}`}><Icon name="trash" /></button>}
      </div>
      <Chips<PayType>
        label="How you're paid"
        value={job.payType}
        onChange={(v) => set({ payType: v })}
        options={[{ value: 'hourly', label: 'Hourly' }, { value: 'salary', label: 'Salary' }, { value: 'other', label: 'Other' }]}
      />
      {job.payType === 'hourly' ? (
        <div className="fields">
          <Field label="Rate (R per hour)"><input inputMode="decimal" value={job.rate || ''} placeholder="65" onChange={(e) => set({ rate: num(e.target.value) })} /></Field>
          <Field label="Usual hours a week"><input inputMode="decimal" value={job.usualHours || ''} placeholder="20" onChange={(e) => set({ usualHours: num(e.target.value) })} /></Field>
        </div>
      ) : null}
      {job.payType === 'hourly' && <ShiftTypesEditor types={job.shiftTypes ?? []} onChange={(t) => set({ shiftTypes: t })} />}
      {job.payType !== 'hourly' ? (
        <Field label={job.payType === 'salary' ? 'Take-home per month (R)' : 'About how much a month (R)'}>
          <input inputMode="decimal" value={job.monthly || ''} placeholder="8000" onChange={(e) => set({ monthly: num(e.target.value) })} />
        </Field>
      ) : null}
    </div>
  );
}

export function BillsEditor({ bills, onChange }: { bills: Bill[]; onChange: (b: Bill[]) => void }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const add = () => {
    if (!name || !num(amount)) return;
    onChange([...bills, { id: uid(), name, amount: num(amount), dueDay: 1 }]);
    setName(''); setAmount('');
  };
  return (
    <div className="stack">
      {bills.map((b) => (
        <div key={b.id} className="card row" style={{ flexDirection: 'row' }}>
          <span className="grow">{b.name}</span>
          <strong className="money">{rand(b.amount)}</strong>
          <button className="btn btn--ghost btn--sm" aria-label={`Remove ${b.name}`} onClick={() => onChange(bills.filter((x) => x.id !== b.id))}><Icon name="trash" size={18} /></button>
        </div>
      ))}
      <div className="fields">
        <Field label="Bill"><input value={name} placeholder="Rent" onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="R per month"><input inputMode="decimal" value={amount} placeholder="3200" onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /></Field>
      </div>
      <button className="btn btn--sm" onClick={add}><Icon name="plus" size={18} /> Add bill</button>
    </div>
  );
}

/** Shift presets for a job: length + usual start. Picking one fills in the end time for you. */
export function ShiftTypesEditor({ types, onChange }: { types: ShiftType[]; onChange: (t: ShiftType[]) => void }) {
  const [hours, setHours] = useState('');
  const [start, setStart] = useState('08:00');
  const add = () => {
    if (!num(hours)) return;
    onChange([...types, { id: uid(), hours: num(hours), start }].sort((a, b) => a.hours - b.hours));
    setHours('');
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <span className="small" style={{ fontWeight: 700 }}>Your usual shifts</span>
      <span className="tiny muted">Add the shift lengths you normally work. When you log hours you just pick one, and the end time is worked out.</span>
      {types.length > 0 && (
        <div className="chips">
          {types.map((t) => (
            <span key={t.id} className="chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'default' }}>
              {t.hours} h · {t.start}–{endFrom(t.start, t.hours)}
              <button type="button" aria-label={`Remove ${t.hours} hour shift`} onClick={() => onChange(types.filter((x) => x.id !== t.id))} style={{ border: 0, background: 'none', padding: 0, cursor: 'pointer', display: 'grid' }}><Icon name="close" size={16} /></button>
            </span>
          ))}
        </div>
      )}
      <div className="row" style={{ alignItems: 'stretch' }}>
        <Field label="Length (hours)"><input inputMode="decimal" value={hours} placeholder="4.5" onChange={(e) => setHours(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /></Field>
        <Field label="Usually starts"><input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <button type="button" className="btn btn--sm" style={{ alignSelf: 'center' }} onClick={add} aria-label="Add shift type"><Icon name="plus" size={18} /></button>
      </div>
    </div>
  );
}
