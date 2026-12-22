import { Check } from 'lucide-react';
import { TYPE_TONE, relDay, hm, type Appt } from '../data';
import { useStore } from '../store';
import { Avatar } from './Avatar';

export function ApptBlock({
  a,
  onOpen,
  who,
  style,
  compact,
}: {
  a: Appt;
  onOpen: (a: Appt) => void;
  who: 'patient' | 'pro';
  style?: React.CSSProperties;
  compact?: boolean;
}) {
  const { pat, pro } = useStore();
  const name = who === 'patient' ? pat(a.pat).name : pro(a.pro).name;
  const tone = TYPE_TONE[a.type];
  const label = `${a.type} com ${name}, ${relDay(a.date)} das ${hm(a.start)} às ${hm(a.start + a.dur)}. ${a.status}`;
  return (
    <button
      className={`blk t-${tone} s-${a.status} ${compact ? 'compact' : ''}`}
      style={style}
      onClick={() => onOpen(a)}
      aria-label={label}
    >
      <Avatar name={name} size={compact ? 24 : 30} tone={tone} />
      <span className="blk-t">
        <b>{name}</b>
        <small>
          {hm(a.start)} – {hm(a.start + a.dur)}
          {a.mode === 'online' ? ' · online' : ''}
        </small>
      </span>
      {a.status === 'checkin' && (
        <i className="blk-flag" title="Aguardando na recepção">
          ●
        </i>
      )}
      {a.status === 'concluida' && <Check size={14} className="blk-ok" aria-hidden />}
    </button>
  );
}
