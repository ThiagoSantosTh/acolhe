import { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { ApptDrawer } from '../../components/ApptDrawer';
import { DateStrip } from '../../components/DateStrip';
import { DayList } from '../../components/DayList';
import { Empty } from '../../components/Empty';
import { Legend } from '../../components/Legend';
import { QuickBook } from '../../components/QuickBook';
import { TimeGrid, type Col } from '../../components/TimeGrid';
import { today, PROS, wd, relDay, addDays, fmtLong, type Appt } from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { useStore } from '../../store';

export function AdminAgenda() {
  const { s } = useStore();
  const m = useMobile();
  const [date, setDate] = useState(today());
  const [open, setOpen] = useState<Appt | null>(null);
  const [nb, setNb] = useState<{ pro: string; start?: number } | null>(null);
  const [proF, setProF] = useState('all');
  const working = PROS.filter(p => p.days.includes(wd(date)));
  const items = s.appts.filter(a => a.date === date && a.status !== 'cancelada');
  const cols: Col[] = working.map(p => ({
    key: p.id,
    label: p.name.replace(/^Dra?\. /, ''),
    sub: p.spec,
  }));
  return (
    <main className="screen">
      {m ? (
        <>
          <div className="cal-bar">
            <b>{relDay(date)}</b>
            <button className="btn sm primary" onClick={() => setNb({ pro: 'd1' })}>
              <Plus size={14} />
              Agendar
            </button>
          </div>
          <DateStrip value={date} onChange={setDate} start={addDays(today(), -2)} />
          <div className="chips scroll-x" role="radiogroup" aria-label="Profissional">
            <button
              role="radio"
              aria-checked={proF === 'all'}
              className={`chip ${proF === 'all' ? 'on' : ''}`}
              onClick={() => setProF('all')}
            >
              Todos
            </button>
            {working.map(p => (
              <button
                key={p.id}
                role="radio"
                aria-checked={proF === p.id}
                className={`chip ${proF === p.id ? 'on' : ''}`}
                onClick={() => setProF(p.id)}
              >
                {p.name.replace(/^Dra?\. /, '').split(' ')[0]}
              </button>
            ))}
          </div>
          <DayList
            items={items.filter(a => proF === 'all' || a.pro === proF)}
            who="patient"
            onOpen={setOpen}
          />
        </>
      ) : (
        <div className="cal card">
          <div className="cal-bar">
            <b>{fmtLong(date)[0].toUpperCase() + fmtLong(date).slice(1)}</b>
            <div className="cal-nav">
              <button
                className="icon-btn"
                onClick={() => setDate(addDays(date, -1))}
                aria-label="Dia anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <button className="btn sm ghost" onClick={() => setDate(today())}>
                Hoje
              </button>
              <button
                className="icon-btn"
                onClick={() => setDate(addDays(date, 1))}
                aria-label="Próximo dia"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <span className="grow" />
            <Legend />
            <button
              className="btn primary sm"
              onClick={() => setNb({ pro: working[0]?.id || 'd1' })}
            >
              <Plus size={14} />
              Novo agendamento
            </button>
          </div>
          {working.length ? (
            <div className="cal-scroll">
              <TimeGrid
                cols={cols}
                items={items}
                colOf={a => a.pro}
                who="patient"
                onOpen={setOpen}
                onEmpty={(pro, start) => setNb({ pro, start })}
                from={8}
                to={19}
              />
            </div>
          ) : (
            <Empty
              icon={<CalendarDays />}
              title="Clínica fechada"
              text="Nenhum profissional atende neste dia."
            />
          )}
        </div>
      )}
      {open && (
        <ApptDrawer a={open} onClose={() => setOpen(null)} onReschedule={() => setOpen(null)} />
      )}
      <QuickBook
        open={!!nb}
        onClose={() => setNb(null)}
        preset={nb ? { pro: nb.pro, date, start: nb.start } : undefined}
      />
    </main>
  );
}
