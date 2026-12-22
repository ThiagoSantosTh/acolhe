import { useState, useMemo } from 'react';
import { Search, UserPlus, ChevronRight } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { Badge } from '../components/Badge';
import { Empty } from '../components/Empty';
import { PatientDrawer } from '../components/PatientDrawer';
import { PatientForm } from '../components/PatientForm';
import { QuickBook } from '../components/QuickBook';
import { today, addDays, age, relDay, hm, fmtDay } from '../data';
import { useMobile } from '../hooks/useMobile';
import { payStatus } from '../lib/payments';
import { useStore } from '../store';

export function Patients() {
  const { s, me } = useStore();
  const m = useMobile();
  const [q, setQ] = useState('');
  const [f, setF] = useState<'todos' | 'prio' | 'pend' | 'novos'>('todos');
  const [open, setOpen] = useState<string | null>(null);
  const [nf, setNf] = useState(false);
  const [book, setBook] = useState<string | null>(null);
  const t = today();
  const base =
    s.role === 'profissional'
      ? s.patients.filter(p => s.appts.some(a => a.pat === p.id && a.pro === me.pro))
      : s.patients;
  const info = useMemo(
    () =>
      new Map(
        base.map(p => {
          const l = s.appts.filter(a => a.pat === p.id);
          const last = l.filter(a => a.status === 'concluida').pop();
          const next = l.find(
            a => a.date >= t && ['agendada', 'confirmada', 'checkin'].includes(a.status),
          );
          const pend = s.payments.filter(x => x.pat === p.id && payStatus(x) !== 'pago').length;
          return [p.id, { last, next, pend }];
        }),
      ),
    [s.appts, s.payments, base],
  ); // eslint-disable-line
  const list = base.filter(
    p =>
      (!q || p.name.toLowerCase().includes(q.toLowerCase()) || p.phone.includes(q)) &&
      (f === 'todos' ||
        (f === 'prio' && p.priority) ||
        (f === 'pend' && info.get(p.id)!.pend) ||
        (f === 'novos' && p.since > addDays(t, -60))),
  );
  return (
    <main className="screen">
      <div className="toolbar">
        <div className="input-i grow">
          <Search size={16} aria-hidden />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Buscar por nome ou telefone"
            aria-label="Buscar paciente"
          />
        </div>
        {s.role === 'admin' && (
          <button className="btn primary" onClick={() => setNf(true)}>
            <UserPlus size={16} />
            {m ? 'Novo' : 'Novo paciente'}
          </button>
        )}
      </div>
      <div className="chips" role="radiogroup" aria-label="Filtros">
        {(
          [
            ['todos', 'Todos'],
            ['prio', 'Prioritários'],
            ['pend', 'Com pendência'],
            ['novos', 'Novos'],
          ] as const
        ).map(([v, l]) => (
          <button
            key={v}
            role="radio"
            aria-checked={f === v}
            className={`chip ${f === v ? 'on' : ''}`}
            onClick={() => setF(v)}
          >
            {l}
          </button>
        ))}
        <span className="muted sm">{list.length} pacientes</span>
      </div>
      {m ? (
        <ul className="pt-cards">
          {list.map(p => {
            const i = info.get(p.id)!;
            return (
              <li key={p.id}>
                <button className="card pt-card" onClick={() => setOpen(p.id)}>
                  <Avatar name={p.name} size={44} />
                  <span className="grow">
                    <b>{p.name}</b>
                    <small>
                      {age(p.birth)} anos · {p.plan}
                    </small>
                    <small>
                      {i.next
                        ? `Próxima: ${relDay(i.next.date)} ${hm(i.next.start)}`
                        : 'Sem consulta marcada'}
                    </small>
                  </span>
                  {i.pend > 0 && <Badge tone="amber">{i.pend}</Badge>}
                  <ChevronRight size={18} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Idade</th>
                <th>Cobertura</th>
                <th>Última consulta</th>
                <th>Próxima</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {list.map(p => {
                const i = info.get(p.id)!;
                return (
                  <tr
                    key={p.id}
                    onClick={() => setOpen(p.id)}
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && setOpen(p.id)}
                  >
                    <td>
                      <span className="cell-p">
                        <Avatar name={p.name} size={34} />
                        <span>
                          <b>{p.name}</b>
                          <small>{p.phone}</small>
                        </span>
                      </span>
                    </td>
                    <td>{age(p.birth)}</td>
                    <td>
                      <Badge
                        tone={p.plan === 'SUS' ? 'teal' : p.plan === 'Particular' ? 'pink' : 'blue'}
                      >
                        {p.plan}
                      </Badge>
                    </td>
                    <td>{i.last ? fmtDay(i.last.date) : '—'}</td>
                    <td>{i.next ? `${relDay(i.next.date)} · ${hm(i.next.start)}` : '—'}</td>
                    <td className="sit">
                      {p.priority && <Badge tone="purple">{p.priority}</Badge>}
                      {i.pend > 0 && <Badge tone="amber">{i.pend} pendência</Badge>}
                      {!p.priority && !i.pend && <span className="muted">Em dia</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!list.length && (
        <Empty
          icon={<Search />}
          title="Ninguém encontrado"
          text="Revise a busca ou cadastre um novo paciente."
        />
      )}
      {open && (
        <PatientDrawer
          id={open}
          onClose={() => setOpen(null)}
          onBook={id => {
            setOpen(null);
            setBook(id);
          }}
        />
      )}
      <PatientForm open={nf} onClose={() => setNf(false)} />
      <QuickBook
        open={!!book}
        onClose={() => setBook(null)}
        preset={book ? { pat: book } : undefined}
      />
    </main>
  );
}
