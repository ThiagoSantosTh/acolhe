import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { ApptDrawer } from '../../components/ApptDrawer';
import { Empty } from '../../components/Empty';
import { Seg } from '../../components/Seg';
import { today, type Appt } from '../../data';
import { useStore } from '../../store';
import { ApptRow } from './ApptRow';
import { mine } from './mine';

export function MyAppts() {
  const { s, go } = useStore();
  const [tab, setTab] = useState<'prox' | 'ant'>('prox');
  const [open, setOpen] = useState<Appt | null>(null);
  const t = today();
  const list = mine(s.appts);
  const up = list.filter(
    a => a.date >= t && !['concluida', 'faltou', 'cancelada'].includes(a.status),
  );
  const past = list.filter(a => !up.includes(a)).reverse();
  const show = tab === 'prox' ? up : past;
  return (
    <main className="screen narrow">
      <Seg
        label="Filtrar consultas"
        value={tab}
        onChange={setTab}
        options={[
          { v: 'prox', l: `Próximas (${up.length})` },
          { v: 'ant', l: `Anteriores (${past.length})` },
        ]}
      />
      {show.length ? (
        <ul className="appt-list">
          {show.map(a => (
            <li key={a.id}>
              <ApptRow a={a} onOpen={setOpen} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          icon={<CalendarDays />}
          title="Nada por aqui"
          text="Quando você agendar, suas consultas aparecem nesta lista."
          action={
            <button className="btn primary" onClick={() => go('agendar')}>
              Agendar consulta
            </button>
          }
        />
      )}
      {open && (
        <ApptDrawer
          a={open}
          onClose={() => setOpen(null)}
          onReschedule={() => {
            setOpen(null);
            go('agendar');
          }}
        />
      )}
    </main>
  );
}
