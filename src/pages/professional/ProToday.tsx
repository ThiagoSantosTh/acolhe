import { useState, useEffect } from 'react';
import { CalendarDays, Users, UserCheck, Timer, Check, AlertTriangle, Play } from 'lucide-react';
import { ApptDrawer } from '../../components/ApptDrawer';
import { Avatar } from '../../components/Avatar';
import { Badge, StatusBadge } from '../../components/Badge';
import { Empty } from '../../components/Empty';
import { Kpi } from '../../components/Kpi';
import { today, nowMin, hm, age, TYPE_TONE, type Appt } from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { useStore, waitNow } from '../../store';

const PRIO = (p?: string) => (p ? 0 : 1);

export function ProToday() {
  const { s, d, pat, toast, me, go } = useStore();
  const m = useMobile();
  const [open, setOpen] = useState<Appt | null>(null);
  const [, tick] = useState(0);
  useEffect(() => {
    const i = setInterval(() => tick(x => x + 1), 30000);
    return () => clearInterval(i);
  }, []);
  const t = today();
  const day = s.appts.filter(a => a.pro === me.pro && a.date === t && a.status !== 'cancelada');
  const queue = day
    .filter(a => a.status === 'checkin')
    .sort(
      (a, b) => PRIO(pat(a.pat).priority) - PRIO(pat(b.pat).priority) || a.checkin! - b.checkin!,
    );
  const cur = day.find(a => a.status === 'atendimento');
  const doneL = day.filter(a => a.status === 'concluida');
  const waits = doneL.map(waitNow).filter(Boolean);
  const avg = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0;
  const rest = day.filter(a => ['agendada', 'confirmada'].includes(a.status));
  const call = (a: Appt) => {
    d({ t: 'appt', id: a.id, patch: { status: 'atendimento', called: nowMin() } });
    toast(`Chamando ${pat(a.pat).name.split(' ')[0]} no painel da recepção`, true);
  };
  return (
    <main className="screen">
      <div className="kpis">
        <Kpi
          icon={<CalendarDays />}
          tone="purple"
          label="Consultas hoje"
          value={String(day.length)}
          sub={`${rest.length} ainda por vir`}
        />
        <Kpi
          icon={<Users />}
          tone="amber"
          label="Na sala de espera"
          value={String(queue.length)}
          sub={
            queue.length ? `próximo: ${pat(queue[0].pat).name.split(' ')[0]}` : 'ninguém aguardando'
          }
        />
        <Kpi
          icon={<UserCheck />}
          tone="green"
          label="Atendidos"
          value={String(doneL.length)}
          sub={`${day.filter(a => a.status === 'faltou').length} faltas`}
        />
        <Kpi
          icon={<Timer />}
          tone="pink"
          label="Espera média hoje"
          value={`${avg} min`}
          sub="meta: até 15 min"
        />
      </div>
      <div className="cols-2 wide-l">
        <section className="card" aria-labelledby="fila">
          <div className="card-h">
            <h2 id="fila">Fila de atendimento</h2>
            <Badge tone="amber">{queue.length} aguardando</Badge>
          </div>
          {cur && (
            <div className="now-card">
              <span className="live" aria-hidden />
              Em atendimento
              <div className="person">
                <Avatar name={pat(cur.pat).name} size={44} />
                <div className="grow">
                  <b>{pat(cur.pat).name}</b>
                  <span>
                    {cur.type} · {hm(cur.start)} · {age(pat(cur.pat).birth)} anos
                  </span>
                </div>
                <button className="btn white sm" onClick={() => setOpen(cur)}>
                  <Check size={14} />
                  Finalizar
                </button>
              </div>
            </div>
          )}
          {queue.length ? (
            <ol className="queue-list">
              {queue.map((a, i) => {
                const p = pat(a.pat);
                return (
                  <li key={a.id}>
                    <span className="qn">{i + 1}</span>
                    <button className="grow ql-b" onClick={() => setOpen(a)}>
                      <b>{p.name}</b>
                      <small>
                        {hm(a.start)} · {a.type} · aguardando há {waitNow(a)} min
                      </small>
                      {(p.priority || p.allergies) && (
                        <span className="alerts">
                          {p.priority && <Badge tone="purple">{p.priority}</Badge>}
                          {p.allergies && (
                            <Badge tone="red">
                              <AlertTriangle size={11} />
                              {p.allergies}
                            </Badge>
                          )}
                        </span>
                      )}
                    </button>
                    <button
                      className="btn primary sm"
                      disabled={!!cur}
                      onClick={() => call(a)}
                      aria-label={`Chamar ${p.name}`}
                    >
                      <Play size={14} />
                      Chamar
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <Empty
              icon={<Users />}
              title="Sala de espera vazia"
              text="Quando o paciente fizer check-in pelo app ou na recepção, ele aparece aqui."
            />
          )}
        </section>
        <section className="card" aria-labelledby="ag-h">
          <div className="card-h">
            <h2 id="ag-h">Agenda de hoje</h2>
            <button className="link" onClick={() => go('agenda')}>
              Semana
            </button>
          </div>
          <ul className="mini-ag">
            {day.map(a => (
              <li key={a.id}>
                <button
                  onClick={() => setOpen(a)}
                  className={a.status === 'concluida' || a.status === 'faltou' ? 'past' : ''}
                >
                  <span className="t">{hm(a.start)}</span>
                  <i className={`hdot t-${TYPE_TONE[a.type]}`} />
                  <span className="grow">
                    <b>{pat(a.pat).name}</b>
                    <small>{a.type}</small>
                  </span>
                  <StatusBadge s={a.status} />
                </button>
              </li>
            ))}
          </ul>
          {m && !day.length && (
            <Empty
              icon={<CalendarDays />}
              title="Sem consultas hoje"
              text="Aproveite para revisar prontuários."
            />
          )}
        </section>
      </div>
      {open && <ApptDrawer a={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
