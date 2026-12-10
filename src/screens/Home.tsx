import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { goalMonthly, potOnTrack, weekPlan } from '../lib/calc';
import { num, rand, uid } from '../lib/money';
import { fmtRange, today, weekEnd, weekStart } from '../lib/dates';
import { BudgieCard, Field, Icon, Progress, Sheet, useToast } from '../components/ui';
import { Budgie } from '../budgie/Budgie';

export default function Home() {
  const s = useStore();
  const nav = useNavigate();
  const plan = weekPlan(s.jobs, s.shifts, s.bills, s.pots, s.goals, s.debts, s.spends, s.extras);
  const [spendOpen, setSpendOpen] = useState(false);
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [toast, say] = useToast();
  const topGoal = s.goals[0];
  const extra = plan.earnedThisWeek - plan.weeklyIncome / 0.9; // above usual

  const addSpend = () => {
    if (!num(amt)) return;
    s.upsert('spends', { id: uid(), date: today(), amount: num(amt), note: note || 'Spending' });
    setAmt(''); setNote(''); setSpendOpen(false); say('Added');
  };

  return (
    <main className="screen">
      <div className="topbar">
        <h1 style={{ fontSize: 26 }}>Hi {s.profile.name || 'there'}</h1>
        <Link to="/settings" aria-label="Settings" className="btn btn--ghost btn--sm"><Icon name="gear" /></Link>
      </div>

      <section className="card card--hero" aria-label="Safe to spend this week">
        <span className="small" style={{ fontWeight: 600 }}>Safe to spend this week · {fmtRange(weekStart(today()), weekEnd(today()))}</span>
        <span className="big money">{rand(plan.safeToSpend)}</span>
        <span className="small">After bills, set-asides, goals and {rand(plan.spentThisWeek)} spent so far</span>
      </section>

      <div className="btns">
        <button className="btn btn--sm" onClick={() => setSpendOpen(true)}><Icon name="plus" size={18} /> Spending</button>
        <button className="btn btn--sm" onClick={() => nav('/hours/new')}><Icon name="clock" size={18} /> Log a shift</button>
      </div>

      <div className="btns">
        <div className="card" style={{ gap: 2 }}><span className="small muted">Earned this week</span><strong className="money" style={{ fontSize: 22 }}>{rand(plan.earnedThisWeek)}</strong></div>
        <div className="card" style={{ gap: 2 }}><span className="small muted">Still expected</span><strong className="money" style={{ fontSize: 22 }}>{rand(plan.stillExpected)}</strong></div>
      </div>

      {(s.bills.length > 0 || s.pots.length > 0) && (
        <>
          <h3>Coming up</h3>
          <div className="card" style={{ gap: 12 }}>
            {s.bills.slice(0, 3).map((b) => (
              <div key={b.id} className="row row--between"><span>{b.name}</span><strong className="money">{rand(b.amount)}</strong></div>
            ))}
            {s.pots.slice(0, 3).map((p) => {
              const t = potOnTrack(p);
              return <div key={p.id} className="row row--between"><span>{p.name} pot</span><strong className={t.ok ? 'ok' : 'alert'}>{t.ok ? 'On track' : 'Behind'}</strong></div>;
            })}
          </div>
        </>
      )}

      {topGoal ? (
        <Link to={`/plan/goal/${topGoal.id}`} className="card card--tap" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="row row--between"><h3>{topGoal.name}</h3><strong className="ok">{Math.round((topGoal.saved / topGoal.target) * 100)}%</strong></div>
          <Progress value={topGoal.saved / topGoal.target} />
          <span className="small muted">{rand(topGoal.saved)} of {rand(topGoal.target)}{goalMonthly(topGoal) ? ` · ${rand(goalMonthly(topGoal))} a month to stay on track` : ''}</span>
        </Link>
      ) : null}

      {extra > 50 && topGoal ? (
        <BudgieCard>
          <p>You earned {rand(extra)} more than usual this week. Move some of it to your {topGoal.name.toLowerCase()}?</p>
          <div className="btns">
            <button className="btn btn--primary btn--sm" onClick={() => { s.addToGoal(topGoal.id, Math.round(extra / 2)); say(`Moved ${rand(Math.round(extra / 2))}`); }}>Move {rand(Math.round(extra / 2))}</button>
            <button className="btn btn--sm">Not now</button>
          </div>
        </BudgieCard>
      ) : !s.goals.length ? (
        <BudgieCard>
          <p>What are you saving towards? Set one goal and I'll map out the road for you.</p>
          <button className="btn btn--primary btn--sm" onClick={() => nav('/plan')}>Set a goal</button>
        </BudgieCard>
      ) : null}

      {!s.shifts.length && (
        <div className="card card--soft row" style={{ flexDirection: 'row' }}>
          <Budgie pose="clocking" size={72} motion="none" />
          <div className="grow stack"><strong>Log your first shift</strong><span className="small muted">Your hours turn into your budget, and a timesheet you can print.</span></div>
        </div>
      )}

      <Sheet open={spendOpen} onClose={() => setSpendOpen(false)} title="Add spending">
        <Field label="Amount (R)"><input autoFocus inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="85" /></Field>
        <Field label="What for?"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Uber Eats" onKeyDown={(e) => e.key === 'Enter' && addSpend()} /></Field>
        <button className="btn btn--primary btn--block" onClick={addSpend}>Add</button>
      </Sheet>
      {toast}
    </main>
  );
}
