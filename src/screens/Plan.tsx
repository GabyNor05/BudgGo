import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { goalMonthly, monthsFromNow, payoffMonths, potMonthly, potOnTrack } from '../lib/calc';
import { fmtShort, today, fromISO } from '../lib/dates';
import { num, rand, uid } from '../lib/money';
import { BudgieCard, Chips, Empty, Field, Icon, Progress, Sheet, Status } from '../components/ui';
import { TrailMini } from '../components/Trail';

type Tab = 'goals' | 'pots' | 'debt';
const monthYear = (iso: string) => fromISO(iso).toLocaleDateString('en-ZA', { month: 'short', year: 'numeric' });

export default function Plan() {
  const s = useStore();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'goals';
  const [sheet, setSheet] = useState<Tab | null>(null);
  const [f, setF] = useState({ name: '', a: '', b: '', c: '', date: '' });
  const reset = () => { setF({ name: '', a: '', b: '', c: '', date: '' }); setSheet(null); };

  const save = () => {
    if (!f.name || !num(f.a)) return;
    if (sheet === 'goals') s.upsert('goals', { id: uid(), name: f.name, target: num(f.a), saved: num(f.b), targetDate: f.date || undefined, createdAt: today(), history: num(f.b) ? [{ date: today(), amount: num(f.b) }] : [] });
    if (sheet === 'pots') s.upsert('pots', { id: uid(), name: f.name, target: num(f.a), saved: num(f.b), due: f.date || monthsFromNow(6), createdAt: today() });
    if (sheet === 'debt') s.upsert('debts', { id: uid(), name: f.name, balance: num(f.a), ratePct: num(f.b), payment: num(f.c) });
    reset();
  };

  const totalDebt = s.debts.reduce((a, d) => a + d.balance, 0);
  const lastPayoff = Math.max(0, ...s.debts.map(payoffMonths));

  return (
    <main className="screen">
      <h1>Plan</h1>
      <Chips<Tab> label="Plan section" value={tab} onChange={(v) => setParams({ tab: v })}
        options={[{ value: 'goals', label: 'Goals' }, { value: 'pots', label: 'Set-aside pots' }, { value: 'debt', label: 'Debt' }]} />

      {tab === 'goals' && (
        <>
          {s.goals.length === 0 && (
            <Empty title="No goals yet"><p className="muted">What are you saving towards? Start small, and Budgie will map out the road for you.</p></Empty>
          )}
          {s.goals.map((g, i) => {
            const pct = g.saved / g.target;
            return (
              <Link key={g.id} to={`/plan/goal/${g.id}`} className="card card--tap" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="row row--between"><h3>{g.name}</h3><strong className="ok">{Math.round(pct * 100)}%</strong></div>
                <span className="small muted">{rand(g.saved)} of {rand(g.target)}{g.targetDate ? ` · by ${monthYear(g.targetDate)}` : ''}</span>
                {i === 0 ? <TrailMini goal={g} /> : <Progress value={pct} />}
              </Link>
            );
          })}
          <button className="btn btn--block" onClick={() => setSheet('goals')}><Icon name="plus" size={18} /> New goal</button>
        </>
      )}

      {tab === 'pots' && (
        <>
          <p className="muted">For costs that only come once or twice a year: car licence, back to school, December.</p>
          {s.pots.length === 0 && <Empty pose="saving" title="No pots yet"><p className="muted">Split a big yearly cost into small monthly amounts.</p></Empty>}
          {s.pots.map((p) => {
            const t = potOnTrack(p);
            return (
              <div key={p.id} className="card">
                <div className="row row--between"><h3>{p.name}</h3><strong className="money">{rand(p.target)}</strong></div>
                <span className="small muted">Due {fmtShort(p.due)} · {rand(potMonthly(p))} a month</span>
                <Progress value={p.saved / p.target} alert={!t.ok} />
                <Status ok={t.ok}>{t.ok ? `On track · ${rand(p.saved)} saved` : `Behind by ${rand(t.behind)}`}</Status>
                <div className="btns">
                  <button className="btn btn--sm" onClick={() => s.upsert('pots', { ...p, saved: p.saved + Math.round(potMonthly(p)) })}>+ {rand(Math.round(potMonthly(p)))}</button>
                  <button className="btn btn--sm btn--ghost" onClick={() => confirm(`Delete ${p.name}?`) && s.remove('pots', p.id)}>Delete</button>
                </div>
              </div>
            );
          })}
          <BudgieCard tone="melon"><p>Late car licence renewals pick up penalties the longer you wait. A pot keeps it to a small amount each month.</p></BudgieCard>
          <button className="btn btn--block" onClick={() => setSheet('pots')}><Icon name="plus" size={18} /> Add a pot</button>
        </>
      )}

      {tab === 'debt' && (
        <>
          {s.debts.length > 0 && (
            <div className="card card--hero">
              <span className="small">Total owed</span>
              <span className="big money">{rand(totalDebt)}</span>
              <span className="small">{isFinite(lastPayoff) ? `Debt-free by ${monthYear(monthsFromNow(lastPayoff))} at your current payments` : 'Some payments are too low to clear the debt'}</span>
            </div>
          )}
          {s.debts.length === 0 && <Empty pose="nudge" title="No debts added"><p className="muted">Add store cards, loans or contracts to see when each one is paid off.</p></Empty>}
          {s.debts.map((d) => {
            const m = payoffMonths(d);
            return (
              <div key={d.id} className="card">
                <div className="row row--between"><h3>{d.name}</h3><strong className="money">{rand(d.balance)}</strong></div>
                <span className="small muted">{d.ratePct ? `${d.ratePct}% interest · ` : ''}{rand(d.payment)} a month</span>
                <Status ok={isFinite(m)}>{isFinite(m) ? `Paid off by ${monthYear(monthsFromNow(m))}` : 'This payment doesn\'t cover the interest'}</Status>
                <button className="btn btn--sm btn--ghost" onClick={() => confirm(`Delete ${d.name}?`) && s.remove('debts', d.id)}>Delete</button>
              </div>
            );
          })}
          {s.debts.length > 0 && (() => {
            const top = [...s.debts].sort((a, b) => b.ratePct - a.ratePct)[0];
            const sooner = payoffMonths(top) - payoffMonths({ ...top, payment: top.payment + 100 });
            return isFinite(sooner) && sooner > 0 ? <BudgieCard><p>Paying R100 extra on the {top.name.toLowerCase()} clears it about {sooner} month{sooner > 1 ? 's' : ''} sooner.</p></BudgieCard> : null;
          })()}
          <button className="btn btn--block" onClick={() => setSheet('debt')}><Icon name="plus" size={18} /> Add a debt</button>
          <p className="tiny muted">Tip: you can get one free credit report a year from each credit bureau to check your balances.</p>
        </>
      )}

      <Sheet open={!!sheet} onClose={reset} title={sheet === 'goals' ? 'New goal' : sheet === 'pots' ? 'New pot' : 'Add a debt'}>
        <Field label="Name"><input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder={sheet === 'goals' ? 'Laptop fund' : sheet === 'pots' ? 'Car licence' : 'Clothing store card'} /></Field>
        {sheet === 'debt' ? (
          <>
            <div className="fields">
              <Field label="Amount owed (R)"><input inputMode="decimal" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} /></Field>
              <Field label="Interest % a year"><input inputMode="decimal" value={f.b} onChange={(e) => setF({ ...f, b: e.target.value })} placeholder="21" /></Field>
            </div>
            <Field label="You pay (R a month)"><input inputMode="decimal" value={f.c} onChange={(e) => setF({ ...f, c: e.target.value })} /></Field>
          </>
        ) : (
          <>
            <div className="fields">
              <Field label="Target (R)"><input inputMode="decimal" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} /></Field>
              <Field label="Saved so far (R)"><input inputMode="decimal" value={f.b} onChange={(e) => setF({ ...f, b: e.target.value })} placeholder="0" /></Field>
            </div>
            <Field label={sheet === 'pots' ? 'Due date' : 'Target date (optional)'}><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
            {sheet === 'goals' && f.date && num(f.a) > 0 && <p className="small muted">That's about {rand(goalMonthly({ id: '', name: '', target: num(f.a), saved: num(f.b), targetDate: f.date, createdAt: today(), history: [] }))} a month.</p>}
          </>
        )}
        <button className="btn btn--primary btn--block" onClick={save}>Save</button>
      </Sheet>
    </main>
  );
}
