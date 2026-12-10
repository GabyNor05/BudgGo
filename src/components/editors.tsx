import { useState } from 'react';
import type { Bill, Job, PayType } from '../lib/types';
import { num, rand, uid } from '../lib/money';
import { Chips, Field, Icon } from './ui';

export const blankJob = (): Job => ({ id: uid(), name: '', payType: 'hourly', rate: 0, monthly: 0, usualHours: 0 });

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
      ) : (
        <Field label={job.payType === 'salary' ? 'Take-home per month (R)' : 'About how much a month (R)'}>
          <input inputMode="decimal" value={job.monthly || ''} placeholder="8000" onChange={(e) => set({ monthly: num(e.target.value) })} />
        </Field>
      )}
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
