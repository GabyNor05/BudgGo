import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { checkpoints, goalMonthly } from '../lib/calc';
import { num, rand } from '../lib/money';
import { Back, BudgieCard, Field, Sheet } from '../components/ui';
import { TrailFull } from '../components/Trail';
import { Budgie } from '../budgie/Budgie';

export default function GoalDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const s = useStore();
  const g = s.goals.find((x) => x.id === id);
  const [add, setAdd] = useState('');
  const [open, setOpen] = useState(false);
  const [party, setParty] = useState<number | null>(null);
  if (!g) return <main className="screen"><Back to="/plan" label="Goals" /><p>Goal not found.</p></main>;

  const suggest = Math.max(50, Math.round((goalMonthly(g) || g.target / 20) / 4 / 10) * 10);
  const addMoney = (amount: number) => {
    const before = g.saved;
    s.addToGoal(g.id, amount);
    const crossed = checkpoints(g).filter((c) => c > 0 && before < c && before + amount >= c).pop();
    if (crossed) { setParty(crossed); navigator.vibrate?.(30); }
    setOpen(false); setAdd('');
  };

  if (party !== null) {
    const pct = Math.round((party / g.target) * 100);
    return (
      <main className="screen screen--plain" style={{ textAlign: 'center', alignItems: 'center', justifyContent: 'center', minHeight: '100%' }}>
        <Budgie pose="celebrate" size={220} blob />
        <h1>{pct >= 100 ? 'Goal reached!' : 'Checkpoint reached!'}</h1>
        <p className="muted">Your {g.name.toLowerCase()} just hit {rand(party)}. {pct >= 100 ? 'You did it.' : `That's ${pct}% of the way.`}</p>
        <button className="btn btn--primary btn--block" onClick={() => setParty(null)}>Keep going</button>
      </main>
    );
  }

  return (
    <main className="screen">
      <div className="topbar">
        <Back to="/plan" label="Goals" />
        <button className="link" onClick={() => confirm(`Delete ${g.name}?`) && (s.remove('goals', g.id), nav('/plan'))}>Delete</button>
      </div>
      <h1>{g.name}</h1>
      <p><span style={{ fontFamily: 'var(--font-head)', fontSize: 30, fontWeight: 700 }} className="money">{rand(g.saved)}</span> <span className="muted">of {rand(g.target)}</span></p>
      <TrailFull goal={g} />
      <BudgieCard>
        <p>Adding {rand(suggest)} now gets you closer to the next checkpoint.</p>
        <div className="btns">
          <button className="btn btn--primary btn--sm" onClick={() => addMoney(suggest)}>Add {rand(suggest)}</button>
          <button className="btn btn--sm" onClick={() => setOpen(true)}>Other amount</button>
        </div>
      </BudgieCard>
      <Sheet open={open} onClose={() => setOpen(false)} title="Add to goal">
        <Field label="Amount (R)"><input autoFocus inputMode="decimal" value={add} onChange={(e) => setAdd(e.target.value)} /></Field>
        <div className="btns">
          <button className="btn btn--primary" onClick={() => num(add) && addMoney(num(add))}>Add</button>
          <button className="btn btn--danger" onClick={() => num(add) && addMoney(-num(add))}>Take out</button>
        </div>
      </Sheet>
    </main>
  );
}
