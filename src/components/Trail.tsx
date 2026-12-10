import { checkpoints, etaFor } from '../lib/calc';
import type { Goal } from '../lib/types';
import { rand } from '../lib/money';
import { fmtShort } from '../lib/dates';
import roadSrc from '../budgie/art/road.svg';

/** Compact goal trail for the Plan card: a gentle road with checkpoints every 25%. */
export function TrailMini({ goal }: { goal: Goal }) {
  const pts = checkpoints(goal);
  const f = Math.min(1, goal.saved / goal.target);
  const W = 300, H = 70;
  const xs = [12, 82, 152, 222, 288];
  const ys = [44, 40, 50, 30, 44];
  const d = `M${xs[0]},${ys[0]} C40,30 60,30 ${xs[1]},${ys[1]} S125,62 ${xs[2]},${ys[2]} S195,20 ${xs[3]},${ys[3]} S270,36 ${xs[4]},${ys[4]}`;
  const segIndex = Math.min(3, Math.floor(f * 4));
  const local = f * 4 - segIndex;
  const mx = xs[segIndex] + (xs[segIndex + 1] - xs[segIndex]) * local;
  const my = ys[segIndex] + (ys[segIndex + 1] - ys[segIndex]) * local;
  const next = pts.find((p) => p > goal.saved);
  const eta = next ? etaFor(goal, next) : null;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${Math.round(f * 100)}% of the way to ${rand(goal.target)}`}>
        <defs><clipPath id={`done-${goal.id}`}><rect x="0" y="0" width={mx} height={H} /></clipPath></defs>
        <path d={d} fill="none" stroke="var(--sky)" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round" />
        <path d={d} fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" clipPath={`url(#done-${goal.id})`} />
        {xs.map((x, i) => (
          <circle key={i} cx={x} cy={ys[i]} r={i === 4 ? 8 : 6} fill={goal.saved >= pts[i] ? 'var(--primary)' : '#fff'} stroke={goal.saved >= pts[i] ? 'var(--primary)' : 'var(--sky)'} strokeWidth="3" />
        ))}
        <circle cx={mx} cy={my} r="8" fill="var(--cupid)" stroke="#fff" strokeWidth="3" />
      </svg>
      <div className="row row--between tiny muted"><span>R0</span><span>{rand(pts[2])}</span><span>{rand(goal.target)}</span></div>
      {next && <div className="card card--soft small" style={{ marginTop: 8, padding: 10, flexDirection: 'row', alignItems: 'center' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--cupid)' }} /> Next checkpoint {rand(next)}{eta ? ` around ${fmtShort(eta)}` : ''}</div>}
    </div>
  );
}

/** Full vertical road for the goal detail screen. */
export function TrailFull({ goal }: { goal: Goal }) {
  const pts = checkpoints(goal);
  const f = Math.min(1, goal.saved / goal.target);
  const H = 420, W = 320;
  // Winding road from bottom (R0) to top (target)
  const nodes = [[120, 400], [70, 300], [150, 205], [230, 115], [160, 20]] as const;
  const d = `M${nodes[0]} C40,370 40,330 ${nodes[1]} S120,230 ${nodes[2]} S250,160 ${nodes[3]} S200,30 ${nodes[4]}`;
  const seg = Math.min(3, Math.floor(f * 4)), loc = f * 4 - seg;
  const mx = nodes[seg][0] + (nodes[seg + 1][0] - nodes[seg][0]) * loc;
  const my = nodes[seg][1] + (nodes[seg + 1][1] - nodes[seg][1]) * loc;
  const reachedDate = (amount: number) => {
    let run = 0;
    for (const h of goal.history) { run += h.amount; if (run >= amount) return h.date; }
    return null;
  };
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} width="100%" role="img" aria-label={`Goal road: ${rand(goal.saved)} of ${rand(goal.target)}`}>
      <defs><clipPath id={`full-${goal.id}`}><rect x="0" y={my} width={W} height={H + 20 - my} /></clipPath></defs>
      <path d={d} fill="none" stroke="var(--sky)" strokeWidth="9" strokeDasharray="2 14" strokeLinecap="round" />
      <path d={d} fill="none" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" clipPath={`url(#full-${goal.id})`} />
      {nodes.map(([x, y], i) => {
        const done = goal.saved >= pts[i];
        const date = i === 0 ? fmtShort(goal.createdAt) : done ? (reachedDate(pts[i]) ? fmtShort(reachedDate(pts[i])!) : 'Reached') : (etaFor(goal, pts[i]) ? `About ${fmtShort(etaFor(goal, pts[i])!)}` : '');
        const left = x > 160;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={i === 4 ? 12 : 9} fill={done ? 'var(--primary)' : '#fff'} stroke={done ? 'var(--primary)' : 'var(--sky)'} strokeWidth="4" />
            <text x={left ? x - 22 : x + 22} y={y - 2} textAnchor={left ? 'end' : 'start'} style={{ font: '700 15px Figtree', fill: 'var(--ink)' }}>{rand(pts[i])}</text>
            <text x={left ? x - 22 : x + 22} y={y + 16} textAnchor={left ? 'end' : 'start'} style={{ font: '400 12px Figtree', fill: 'var(--muted)' }}>{i === 0 ? `Started ${date}` : date}</text>
          </g>
        );
      })}
      <image href={roadSrc} x={mx - 26} y={my - 58} width="52" height="61" />
    </svg>
  );
}
