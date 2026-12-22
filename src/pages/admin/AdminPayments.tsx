import { useState } from 'react';
import { CircleDollarSign, Clock, AlertTriangle, Activity, Search, Filter } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Kpi } from '../../components/Kpi';
import { Modal } from '../../components/Modal';
import { today, brl, fmtDay } from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { payStatus, PAY_TONE, PAY_LABEL } from '../../lib/payments';
import { useStore } from '../../store';

export function AdminPayments() {
  const { s, d, pat, toast } = useStore();
  const m = useMobile();
  const [f, setF] = useState<'todos' | 'pendente' | 'atrasado' | 'pago'>('todos');
  const [q, setQ] = useState('');
  const [reg, setReg] = useState<string | null>(null);
  const [method, setMethod] = useState('Pix');
  const t = today();
  const month = t.slice(0, 7);
  const all = s.payments
    .map(p => ({ ...p, st: payStatus(p) }))
    .sort((a, b) => b.due.localeCompare(a.due));
  const list = all.filter(
    p =>
      (f === 'todos' || p.st === f) &&
      (!q || pat(p.pat).name.toLowerCase().includes(q.toLowerCase())),
  );
  const sum = (l: typeof all) => l.reduce((a, p) => a + p.value, 0);
  const paidM = all.filter(p => p.st === 'pago' && (p.paidAt || '').startsWith(month));
  const r = all.find(p => p.id === reg);
  return (
    <main className="screen">
      <div className="kpis">
        <Kpi
          icon={<CircleDollarSign />}
          tone="teal"
          label="Recebido no mês"
          value={brl(sum(paidM))}
          sub={`${paidM.length} pagamentos`}
        />
        <Kpi
          icon={<Clock />}
          tone="amber"
          label="A receber"
          value={brl(sum(all.filter(p => p.st === 'pendente')))}
          sub={`${all.filter(p => p.st === 'pendente').length} no prazo`}
        />
        <Kpi
          icon={<AlertTriangle />}
          tone="pink"
          label="Em atraso"
          value={brl(sum(all.filter(p => p.st === 'atrasado')))}
          sub={`${all.filter(p => p.st === 'atrasado').length} cobranças`}
        />
        <Kpi
          icon={<Activity />}
          tone="purple"
          label="Ticket médio"
          value={brl(paidM.length ? sum(paidM) / paidM.length : 0)}
          sub="consultas particulares"
        />
      </div>
      <div className="toolbar">
        <div className="input-i grow">
          <Search size={16} aria-hidden />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Buscar paciente"
            aria-label="Buscar paciente"
          />
        </div>
        <span className="muted sm">
          <Filter size={14} /> {list.length} itens
        </span>
      </div>
      <div className="chips" role="radiogroup" aria-label="Situação">
        {(
          [
            ['todos', 'Todos'],
            ['pendente', 'Pendentes'],
            ['atrasado', 'Em atraso'],
            ['pago', 'Pagos'],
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
      </div>
      {m ? (
        <ul className="pay-list">
          {list.slice(0, 40).map(p => (
            <li key={p.id} className="card pay">
              <Avatar name={pat(p.pat).name} size={36} />
              <div className="grow">
                <b>{pat(p.pat).name}</b>
                <small>
                  {p.desc} ·{' '}
                  {p.st === 'pago' ? `pago ${fmtDay(p.paidAt!)}` : `vence ${fmtDay(p.due)}`}
                </small>
              </div>
              <div className="pay-r">
                <b>{brl(p.value)}</b>
                <Badge tone={PAY_TONE[p.st]}>{PAY_LABEL[p.st]}</Badge>
              </div>
              {p.st !== 'pago' && (
                <button className="btn sm soft" onClick={() => setReg(p.id)}>
                  Registrar
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Descrição</th>
                <th>Vencimento</th>
                <th>Forma</th>
                <th className="r">Valor</th>
                <th>Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.slice(0, 60).map(p => (
                <tr key={p.id}>
                  <td>
                    <span className="cell-p">
                      <Avatar name={pat(p.pat).name} size={32} />
                      <b>{pat(p.pat).name}</b>
                    </span>
                  </td>
                  <td>{p.desc}</td>
                  <td>{fmtDay(p.due)}</td>
                  <td>{p.method || '—'}</td>
                  <td className="r">
                    <b>{brl(p.value)}</b>
                  </td>
                  <td>
                    <Badge tone={PAY_TONE[p.st]} dot>
                      {PAY_LABEL[p.st]}
                    </Badge>
                  </td>
                  <td className="r">
                    {p.st !== 'pago' && (
                      <button
                        className="btn sm soft"
                        onClick={() => setReg(p.id)}
                        aria-label={`Registrar pagamento de ${pat(p.pat).name}`}
                      >
                        Registrar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal
        open={!!r}
        onClose={() => setReg(null)}
        title="Registrar pagamento"
        id="registrar-pagamento"
        foot={
          <>
            <button className="btn ghost" onClick={() => setReg(null)}>
              Cancelar
            </button>
            <button
              className="btn primary"
              onClick={() => {
                d({ t: 'pay', id: r!.id, method });
                toast(`Pagamento de ${brl(r!.value)} registrado`, true);
                setReg(null);
              }}
            >
              Confirmar {r ? brl(r.value) : ''}
            </button>
          </>
        }
      >
        {r && (
          <>
            <div className="person card">
              <Avatar name={pat(r.pat).name} size={40} />
              <div className="grow">
                <b>{pat(r.pat).name}</b>
                <span>{r.desc}</span>
              </div>
              <b>{brl(r.value)}</b>
            </div>
            <p className="lbl">Forma de pagamento</p>
            <div className="radio-cards">
              {['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'].map(x => (
                <button
                  key={x}
                  role="radio"
                  aria-checked={method === x}
                  className={`rc ${method === x ? 'on' : ''}`}
                  onClick={() => setMethod(x)}
                >
                  <i aria-hidden />
                  <span>
                    <b>{x}</b>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </Modal>
    </main>
  );
}
