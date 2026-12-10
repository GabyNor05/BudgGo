import { useRef, useState, type PointerEvent } from 'react';
import { useStore } from '../lib/store';
import { weekPlan } from '../lib/calc';
import { addDays, fmtShort, today } from '../lib/dates';
import { hrs, num, rand, uid } from '../lib/money';
import { Budgie } from '../budgie/Budgie';
import { Field, Status } from '../components/ui';

type Choice = 'save' | 'sleep' | 'go';
const THRESHOLD = 90;

/** ★ The selling point: see the cost in hours of work and the effect on your week before you spend. */
export default function BeforeYouGo() {
  const s = useStore();
  const [item, setItem] = useState('');
  const [price, setPrice] = useState('');
  const [done, setDone] = useState<Choice | null>(null);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const start = useRef({ x: 0, y: 0 });
  const p = num(price);
  const plan = weekPlan(s.jobs, s.shifts, s.bills, s.pots, s.goals, s.debts, s.spends, s.extras);
  const hourly = s.jobs.filter((j) => j.payType === 'hourly' && j.rate > 0).sort((a, b) => a.rate - b.rate);
  const after = plan.safeToSpend - p;
  const goal = s.goals[0];
  const weeksLater = goal && plan.weeklyGoalSaving > 0 ? Math.ceil(p / plan.weeklyGoalSaving) : 0;
  const billsWeekly = s.bills.reduce((a, b) => a + b.amount, 0) * 12 / 52;
  const billsCovered = plan.weeklyIncome - billsWeekly - plan.spentThisWeek - p >= 0;

  const decide = (c: Choice) => {
    s.upsert('decisions', { id: uid(), item: item || 'Something', price: p, choice: c, date: today(), remindAt: c === 'sleep' ? addDays(today(), 2) : undefined });
    if (c === 'go') s.upsert('spends', { id: uid(), date: today(), amount: p, note: item || 'Purchase' });
    if (c === 'save' && goal === undefined) s.upsert('goals', { id: uid(), name: item || 'Saving up', target: p, saved: 0, createdAt: today(), history: [] });
    setDone(c);
  };

  const onDown = (e: PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; setDrag({ x: 0, y: 0, active: true }); (e.target as Element).setPointerCapture(e.pointerId); };
  const onMove = (e: PointerEvent) => drag.active && setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, active: true });
  const onUp = () => {
    const { x, y } = drag;
    setDrag({ x: 0, y: 0, active: false });
    if (x < -THRESHOLD) decide('save'); else if (x > THRESHOLD) decide('go'); else if (y < -THRESHOLD) decide('sleep');
  };
  const reset = () => { setItem(''); setPrice(''); setDone(null); };

  if (done) {
    const map = {
      save: { pose: 'saving' as const, title: 'Saved for later.', body: goal ? `Nothing spent. Your ${goal.name.toLowerCase()} stays on track.` : `I've started a goal for ${item || 'it'} so you can save up for it.` },
      sleep: { pose: 'sleep' as const, title: 'Good call. Sleep on it.', body: `I'll ask you again on ${fmtShort(addDays(today(), 2))}. Nothing changes in your plan until you decide.` },
      go: { pose: 'celebrate' as const, title: 'Enjoy it!', body: `${rand(p)} added to this week's spending. You've got ${rand(after)} left to spend safely.` }
    }[done];
    return (
      <main className="screen" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div style={{ height: 24 }} />
        <Budgie pose={map.pose} size={200} blob />
        <h2>{map.title}</h2>
        <p className="muted">{map.body}</p>
        <button className="btn btn--primary btn--block" onClick={reset}>Done</button>
      </main>
    );
  }

  const tilt = drag.x / 20;
  const hint = drag.x < -40 ? 'save' : drag.x > 40 ? 'go' : drag.y < -40 ? 'sleep' : null;

  return (
    <main className="screen">
      <span className="eyebrow">Before you Go</span>
      <h1>Thinking of buying something?</h1>
      <div className="fields">
        <Field label="What is it?"><input value={item} onChange={(e) => setItem(e.target.value)} placeholder="New sneakers" /></Field>
        <Field label="Price (R)"><input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1200" /></Field>
      </div>

      {p > 0 ? (
        <>
          <div
            className="card"
            style={{ touchAction: 'none', boxShadow: '0 8px 24px rgba(31,45,44,.12)', transform: `translate(${drag.x}px, ${Math.min(0, drag.y)}px) rotate(${tilt}deg)`, transition: drag.active ? 'none' : 'transform .3s cubic-bezier(.2,.8,.2,1)', cursor: 'grab', gap: 12 }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            aria-label="Decision card. Swipe left to save, up to sleep on it, right to go for it, or use the buttons."
          >
            <div className="row row--between"><h3>{item || 'This'}</h3><h3 className="money">{rand(p)}</h3></div>
            <div className="card card--soft" style={{ gap: 2 }}>
              {hourly.length ? (
                <>
                  <strong>That's about {hrs(Math.round((p / hourly[0].rate) * 10) / 10)} at your {hourly[0].name.toLowerCase()} job</strong>
                  {hourly.slice(1).map((j) => <span key={j.id} className="small muted">or {hrs(Math.round((p / j.rate) * 10) / 10)} of {j.name.toLowerCase()}</span>)}
                </>
              ) : (
                <strong>That's {Math.round((p / Math.max(1, plan.weeklyIncome)) * 100)}% of a normal week's income</strong>
              )}
            </div>
            <Status ok={billsCovered}>{billsCovered ? 'Rent and bills are still covered' : 'This eats into money set aside for bills'}</Status>
            {goal && <Status ok={weeksLater <= 1}>{weeksLater <= 1 ? `${goal.name} stays on track` : `${goal.name} moves about ${weeksLater} weeks later`}</Status>}
            <Status ok={after >= 0}>Safe to spend this week {after >= 0 ? 'drops to' : 'goes to'} {rand(after)}</Status>
            <div className="row row--between tiny muted" aria-hidden><span style={{ fontWeight: hint === 'save' ? 700 : 400 }}>‹ save</span><span style={{ fontWeight: hint === 'sleep' ? 700 : 400 }}>sleep on it ˄</span><span style={{ fontWeight: hint === 'go' ? 700 : 400 }}>go ›</span></div>
          </div>
          <div className="btns">
            <button className="btn btn--primary" onClick={() => decide('save')}>Save for it</button>
            <button className="btn" onClick={() => decide('sleep')}>Sleep on it</button>
            <button className="btn" onClick={() => decide('go')}>Go for it</button>
          </div>
        </>
      ) : (
        <div className="empty"><Budgie pose="thinking" size={170} blob /><p className="muted">Type in a price and I'll show you what it really costs: in hours, and in your plan.</p></div>
      )}
    </main>
  );
}
