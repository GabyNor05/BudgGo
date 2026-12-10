import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Budgie } from '../budgie/Budgie';
import { fromISO, today } from '../lib/dates';
import type { Pose } from '../budgie/budgie.config';

const PATHS: Record<string, string> = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  chart: 'M4 20h16M7 16v-5M12 16V7M17 16v-8',
  check: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6M12 16.5v.5',
  plus: 'M12 5v14M5 12h14',
  spark: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z',
  left: 'm15 18-6-6 6-6', right: 'm9 18 6-6-6-6',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  printer: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  close: 'M6 6l12 12M18 6 6 18'
};

export function Icon({ name, size = 22, color = 'currentColor', label }: { name: keyof typeof PATHS | string; size?: number; color?: string; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={PATHS[name] ?? ''} />
    </svg>
  );
}

export function TabBar() {
  const tab = (to: string, label: string, icon: string, end = false) => (
    <NavLink to={to} end={end} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
      <Icon name={icon} size={24} />
      <span>{label}</span>
    </NavLink>
  );
  return (
    <nav className="tabbar" aria-label="Main">
      {tab('/', 'Home', 'home', true)}
      {tab('/hours', 'Hours', 'clock')}
      <NavLink to="/go" className={({ isActive }) => `tab tab--go ${isActive ? 'active' : ''}`} aria-label="Before you Go">
        <span className="go-btn">Go</span>
      </NavLink>
      {tab('/plan', 'Plan', 'target')}
      {tab('/insights', 'Insights', 'chart')}
    </nav>
  );
}

export function Chips<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T | T[]; onChange: (v: T) => void; label?: string }) {
  const isOn = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="chip" aria-pressed={isOn(o.value)} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span className="label">{label}</span>{children}</label>;
}

export function Progress({ value, alert }: { value: number; alert?: boolean }) {
  const pct = Math.max(0, Math.min(100, value * 100));
  return <div className={`bar ${alert ? 'bar--alert' : ''}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>;
}

export function Status({ ok, children }: { ok: boolean; children: ReactNode }) {
  return <div className="status"><Icon name={ok ? 'check' : 'alert'} size={20} color={ok ? 'var(--primary)' : 'var(--alert)'} /><span className={ok ? '' : 'alert'}>{children}</span></div>;
}

export function BudgieCard({ children, pose = 'logo' as Pose, tone }: { children: ReactNode; pose?: Pose; tone?: 'melon' }) {
  return (
    <div className="budgie-card" style={tone === 'melon' ? { background: 'var(--melon)' } : undefined}>
      <div className="who"><Budgie pose={pose} size={28} motion="none" /> Budgie</div>
      {children}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="handle" />
        <div className="row row--between"><h2>{title}</h2><button className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div>
        {children}
      </div>
    </div>
  );
}

export function Back({ to, label = 'Back' }: { to?: string; label?: string }) {
  const nav = useNavigate();
  return <button className="back" onClick={() => (to ? nav(to) : nav(-1))}>‹ {label}</button>;
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 2600); return () => clearTimeout(t); }, [msg]);
  const node = msg ? <div className="toast" role="status">{msg}</div> : null;
  return [node, setMsg] as const;
}

export function Empty({ pose = 'empty' as Pose, title, children }: { pose?: Pose; title: string; children?: ReactNode }) {
  return <div className="empty"><Budgie pose={pose} size={150} blob /><h3>{title}</h3>{children}</div>;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Date input that also spells out the day ("Saturday, 12 December") so it's easy to check you picked the right one. */
export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const d = value ? fromISO(value) : null;
  const rel = value === today() ? 'Today · ' : '';
  return (
    <label className="field">
      <span className="label">{label}</span>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} />
      {d && <strong className="date-check" aria-live="polite">{rel}{WEEKDAYS[d.getDay()]}, {d.getDate()} {MONTHS_LONG[d.getMonth()]} {d.getFullYear()}</strong>}
    </label>
  );
}
