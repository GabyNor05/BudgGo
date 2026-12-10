import type { CSSProperties } from 'react';
import { MOTIONS, POSES, type Motion, type Pose } from './budgie.config';
import './budgie.css';

interface Props {
  pose?: Pose;
  /** Override the pose's default motion ('none' to keep him still) */
  motion?: Motion;
  size?: number | string;
  /** Soft lychee circle behind him, as in the Figma screens */
  blob?: boolean;
  loop?: boolean;
  className?: string;
  /** Decorative by default; pass a label to make him meaningful to screen readers */
  label?: string;
}

export function Budgie({ pose = 'logo', motion, size = 120, blob, loop, className = '', label }: Props) {
  const p = POSES[pose];
  const m = motion ?? p.motion;
  const cfg = MOTIONS[m];
  const style = { width: size, '--b-dur': cfg.duration, '--b-amt': cfg.amount } as CSSProperties;
  return (
    <span
      className={`budgie budgie--${m} ${blob ? 'budgie--blob' : ''} ${loop ? 'budgie--loop' : ''} ${className}`}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <img src={p.src} alt="" draggable={false} />
    </span>
  );
}
