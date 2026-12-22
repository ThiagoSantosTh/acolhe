import { ChevronRight } from 'lucide-react';
import { StatusBadge } from '../../components/Badge';
import { TYPE_TONE, fmtDay, hm, type Appt } from '../../data';
import { useStore } from '../../store';

export function ApptRow({ a, onOpen }: { a: Appt; onOpen: (a: Appt) => void }) {
  const { pro } = useStore();
  const r = pro(a.pro);
  return (
    <button className={`arow t-${TYPE_TONE[a.type]}`} onClick={() => onOpen(a)}>
      <span className="arow-date">
        <small>{fmtDay(a.date).split(',')[0]}</small>
        <b>{fmtDay(a.date).split(' ')[1]}</b>
      </span>
      <span className="grow">
        <b>{r.name}</b>
        <small>
          {r.spec} · {a.type} · {hm(a.start)}
        </small>
      </span>
      <StatusBadge s={a.status} />
      <ChevronRight size={18} aria-hidden />
    </button>
  );
}
