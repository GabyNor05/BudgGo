import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { shiftsIn, totals } from '../lib/calc';
import { addDays, fmtShort, inRange, today, weekEnd, weekStart } from '../lib/dates';
import { rand } from '../lib/money';
import { Chips, Sheet } from '../components/ui';
import { Budgie } from '../budgie/Budgie';
import { LEARN, type Card } from '../lib/learn';

export default function Insights() {
  const s = useStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'learn' ? 'learn' : 'insights';
  const [open, setOpen] = useState<Card | null>(null);

  // Last 6 weeks: earned (shifts) vs spent
  const weeks = Array.from({ length: 6 }, (_, i) => weekStart(addDays(today(), -7 * (5 - i))));
  const data = weeks.map((w) => ({
    w,
    earned: totals(shiftsIn(s.shifts, w, weekEnd(w)), s.jobs).pay,
    spent: s.spends.filter((x) => inRange(x.date, w, weekEnd(w))).reduce((a, x) => a + x.amount, 0)
  }));
  const max = Math.max(1, ...data.flatMap((d) => [d.earned, d.spent]));
  const thisW = data[5], lastW = data[4];
  const diff = lastW.spent - thisW.spent;

  const byJob = s.jobs.map((j) => ({ j, pay: totals(s.shifts.filter((x) => x.jobId === j.id && x.date >= weeks[0]), s.jobs).pay })).filter((x) => x.pay > 0);
  const jobTotal = byJob.reduce((a, x) => a + x.pay, 0);
  const colours = ['var(--veranda)', 'var(--cupid)', 'var(--primary)', 'var(--melon)'];

  return (
    <main className="screen">
      <h1>{tab === 'learn' ? 'Learn' : 'Insights'}</h1>
      <Chips label="Section" value={tab} onChange={(v) => setParams(v === 'learn' ? { tab: 'learn' } : {})} options={[{ value: 'insights', label: 'Insights' }, { value: 'learn', label: 'Learn' }]} />

      {tab === 'insights' ? (
        <>
          <div className="card" style={{ gap: 12 }}>
            <strong>Earned vs spent · last 6 weeks</strong>
            <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Bar chart of earnings and spending per week">
              {data.map((d, i) => {
                const x = 12 + i * 48, eh = (d.earned / max) * 110, sh = (d.spent / max) * 110;
                return (
                  <g key={d.w}>
                    <rect x={x} y={120 - eh} width="14" height={eh} rx="3" fill="var(--veranda)" />
                    <rect x={x + 17} y={120 - sh} width="14" height={sh} rx="3" fill="var(--cupid)" />
                    <text x={x + 15} y="140" textAnchor="middle" style={{ font: '400 10px Figtree', fill: 'var(--muted)' }}>{fmtShort(d.w)}</text>
                  </g>
                );
              })}
            </svg>
            <div className="row small"><span style={{ width: 10, height: 10, borderRadius: 5, background: 'var(--veranda)' }} /> Earned <span style={{ width: 10, height: 10, borderRadius: 5, background: 'var(--cupid)', marginLeft: 12 }} /> Spent</div>
            <p className="small muted">
              {thisW.spent === 0 && lastW.spent === 0 ? 'Add spending from Home to see how your weeks compare.' : diff > 0 ? `You've spent ${rand(diff)} less than last week so far.` : `You've spent ${rand(-diff)} more than last week.`}
            </p>
          </div>

          {byJob.length > 0 && (
            <div className="card" style={{ gap: 10 }}>
              <strong>Income by source · 6 weeks</strong>
              <div style={{ display: 'flex', height: 12, borderRadius: 6, overflow: 'hidden' }}>
                {byJob.map((x, i) => <span key={x.j.id} style={{ width: `${(x.pay / jobTotal) * 100}%`, background: colours[i % 4] }} />)}
              </div>
              {byJob.map((x, i) => (
                <div key={x.j.id} className="row row--between small"><span className="row"><span style={{ width: 10, height: 10, borderRadius: 5, background: colours[i % 4] }} />{x.j.name}</span><strong className="money">{rand(x.pay)} · {Math.round((x.pay / jobTotal) * 100)}%</strong></div>
              ))}
            </div>
          )}

          {s.debts.length > 0 && (
            <div className="card"><div className="row row--between"><strong>What you owe</strong><strong className="money">{rand(s.debts.reduce((a, d) => a + d.balance, 0))}</strong></div><span className="small muted">See Plan → Debt for payoff dates.</span></div>
          )}
        </>
      ) : (
        <>
          <button className="card card--melon card--tap" style={{ gap: 8 }} onClick={() => setOpen(LEARN[0])}>
            <span className="tiny" style={{ fontWeight: 700 }}>FOR YOU · {LEARN[0].mins} MIN</span>
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <div className="grow stack"><h2>{LEARN[0].title}</h2><p>{LEARN[0].teaser}</p></div>
              <Budgie pose="reading" size={84} motion="none" />
            </div>
          </button>
          {LEARN.slice(1).map((c) => (
            <button key={c.id} className="card card--tap row" style={{ flexDirection: 'row', gap: 12 }} onClick={() => setOpen(c)}>
              <Budgie pose={c.pose} size={56} motion="none" blob />
              <div className="grow stack" style={{ gap: 0 }}><span className="tiny ok" style={{ fontWeight: 700 }}>{c.tag} · {c.mins} MIN</span><strong>{c.title}</strong></div>
            </button>
          ))}
          <p className="tiny muted">General money education, not personal financial advice.</p>
        </>
      )}

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''}>
        {open?.body.map((p, i) => <p key={i}>{p}</p>)}
        <p className="tiny muted">General money education, not personal financial advice.</p>
      </Sheet>
    </main>
  );
}
