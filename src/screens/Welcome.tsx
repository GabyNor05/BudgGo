import { useNavigate } from 'react-router-dom';
import { Budgie } from '../budgie/Budgie';
import { Icon } from '../components/ui';
import { useStore } from '../lib/store';
import { useRef } from 'react';
import type { State } from '../lib/store';

export default function Welcome() {
  const nav = useNavigate();
  const importAll = useStore((s) => s.importAll);
  const file = useRef<HTMLInputElement>(null);

  const restore = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as Partial<State>;
      importAll(data);
      nav('/');
    } catch {
      alert("That file couldn't be read. Choose a BudgGo backup (.json).");
    }
  };

  return (
    <main className="screen screen--plain" style={{ minHeight: '100%', justifyContent: 'center' }}>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Budgie pose="logo" size={44} motion="none" />
        <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 30, color: 'var(--primary)' }}>BudgGo</span>
      </div>
      <div className="row" style={{ justifyContent: 'center', padding: '12px 0' }}>
        <Budgie pose="hello" size={220} blob />
      </div>
      <h1>Take back the power over your money.</h1>
      <p className="muted">Plan around every shift, every income and every “should I buy this?” moment. Budgie will help along the way.</p>
      <button className="btn btn--primary btn--block" onClick={() => nav('/setup')}>Get started</button>
      <button className="btn btn--block" onClick={() => file.current?.click()}>Restore from a backup</button>
      <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} />
      <div className="status muted"><Icon name="check" size={18} /><span>No bank login needed. Everything stays on this phone.</span></div>
    </main>
  );
}
