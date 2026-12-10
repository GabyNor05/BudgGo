import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import type { Bill, Job } from '../lib/types';
import { BillsEditor, JobEditor, blankJob } from '../components/editors';
import { BudgieCard, Field, Icon, Progress } from '../components/ui';
import { expectedWeekly, SAFE_BASELINE } from '../lib/calc';
import { rand } from '../lib/money';
import { Budgie } from '../budgie/Budgie';

/** Onboarding: 3 steps max (see Notes in Figma: value before effort). */
export default function Setup() {
  const nav = useNavigate();
  const st = useStore();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(st.profile.name);
  const [jobs, setJobs] = useState<Job[]>(st.jobs.length ? st.jobs : [blankJob()]);
  const [bills, setBills] = useState<Bill[]>(st.bills);

  const valid = jobs.filter((j) => j.name.trim());
  const monthly = expectedWeekly(valid) * 52 / 12;

  const finish = () => {
    st.setProfile({ name: name.trim(), onboarded: true });
    valid.forEach((j) => st.upsert('jobs', j));
    bills.forEach((b) => st.upsert('bills', b));
    nav('/');
  };

  return (
    <main className="screen screen--plain">
      <div className="stack">
        <div className="row row--between">
          <span className="small muted">Step {step} of 3</span>
          {step > 1 && <button className="link" onClick={() => setStep(step - 1)}>Back</button>}
        </div>
        <Progress value={step / 3} />
      </div>

      {step === 1 && (
        <>
          <Budgie pose="hello" size={140} blob />
          <h1>Hi! What should we call you?</h1>
          <Field label="Your first name"><input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Gaby" onKeyDown={(e) => e.key === 'Enter' && name.trim() && setStep(2)} /></Field>
          <button className="btn btn--primary btn--block" disabled={!name.trim()} onClick={() => setStep(2)}>Continue</button>
        </>
      )}

      {step === 2 && (
        <>
          <h1>How do you earn?</h1>
          <p className="muted">Add each income source. Different jobs can pay different rates.</p>
          {jobs.map((j, i) => (
            <JobEditor key={j.id} job={j} onChange={(nj) => setJobs(jobs.map((x, k) => (k === i ? nj : x)))} onRemove={jobs.length > 1 ? () => setJobs(jobs.filter((_, k) => k !== i)) : undefined} />
          ))}
          <button className="btn btn--block" style={{ borderStyle: 'dashed' }} onClick={() => setJobs([...jobs, blankJob()])}><Icon name="plus" size={18} /> Add another income source</button>
          {monthly > 0 && (
            <BudgieCard>
              <p>About {rand(monthly)} a month across {valid.length} source{valid.length === 1 ? '' : 's'}. We'll plan from a safe {rand(monthly * SAFE_BASELINE)} in case shifts change.</p>
            </BudgieCard>
          )}
          <button className="btn btn--primary btn--block" disabled={!valid.length} onClick={() => setStep(3)}>Continue</button>
        </>
      )}

      {step === 3 && (
        <>
          <h1>Your main bills</h1>
          <p className="muted">Rent, transport, phone… Add the big ones now. You can add the rest later.</p>
          <BillsEditor bills={bills} onChange={setBills} />
          <button className="btn btn--primary btn--block" onClick={finish}>Show me my week</button>
          <button className="link" onClick={finish}>Skip for now</button>
        </>
      )}
    </main>
  );
}
