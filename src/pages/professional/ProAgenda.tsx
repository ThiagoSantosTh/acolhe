import { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { ApptDrawer } from '../../components/ApptDrawer';
import { DateStrip } from '../../components/DateStrip';
import { DayList } from '../../components/DayList';
import { Legend } from '../../components/Legend';
import { QuickBook } from '../../components/QuickBook';
import { TimeGrid, type Col } from '../../components/TimeGrid';
import {
  today,
  addDays,
  weekStart,
  wdShort,
  dayNum,
  wd,
  monthName,
  parse,
  type Appt,
} from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { useStore } from '../../store';

export function ProAgenda() {
  const { s, me, pro } = useStore();
  const m = useMobile();
  const [ref, setRef] = useState(today());
  const [open, setOpen] = useState<Appt | null>(null);
  const [nb, setNb] = useState<{ date: string; start: number } | null>(null);
  const r = pro(me.pro);
  const ws = addDays(weekStart(ref), 1);
  const days = Array.from({ length: 6 }, (_, i) => addDays(ws, i));
  const items = s.appts.filter(a => a.pro === me.pro && a.status !== 'cancelada');
  const cols: Col[] = days.map(dd => ({
    key: dd,
    label: wdShort(dd)[0].toUpperCase() + wdShort(dd).slice(1),
    sub: String(dayNum(dd)),
    today: dd === today(),
    muted: !r.days.includes(wd(dd)),
  }));
  const dayItems = items.filter(a => a.date === ref);
  return (
    <main className="screen">
      {m ? (
        <>
          <div className="cal-bar">
            <b>
              {monthName(ref)[0].toUpperCase() + monthName(ref).slice(1)} {parse(ref).getFullYear()}
            </b>
            <button className="btn sm soft" onClick={() => setNb({ date: ref, start: -1 })}>
              <Plus size={14} />
              Novo
            </button>
          </div>
          <DateStrip value={ref} onChange={setRef} start={addDays(today(), -2)} days={14} />
          <Legend />
          <DayList items={dayItems} who="patient" onOpen={setOpen} />
        </>
      ) : (
        <div className="cal card">
          <div className="cal-bar">
            <b>
              {monthName(ws)[0].toUpperCase() + monthName(ws).slice(1)} {parse(ws).getFullYear()}
            </b>
            <div className="cal-nav">
              <button
                className="icon-btn"
                onClick={() => setRef(addDays(ref, -7))}
                aria-label="Semana anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <button className="btn sm ghost" onClick={() => setRef(today())}>
                Hoje
              </button>
              <button
                className="icon-btn"
                onClick={() => setRef(addDays(ref, 7))}
                aria-label="Próxima semana"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <span className="grow" />
            <Legend />
          </div>
          <div className="cal-scroll">
            <TimeGrid
              cols={cols}
              items={items}
              colOf={a => a.date}
              who="patient"
              onOpen={setOpen}
              onEmpty={(date, start) => setNb({ date, start })}
              from={r.start}
              to={r.end + 1}
            />
          </div>
        </div>
      )}
      {open && <ApptDrawer a={open} onClose={() => setOpen(null)} />}
      <QuickBook
        open={!!nb}
        onClose={() => setNb(null)}
        preset={
          nb
            ? { pro: me.pro, date: nb.date, start: nb.start >= 0 ? nb.start : undefined }
            : undefined
        }
      />
    </main>
  );
}
