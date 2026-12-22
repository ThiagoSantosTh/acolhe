import { useState } from 'react';
import { Plus, AlertTriangle, Phone, User, FileText } from 'lucide-react';
import { age, TYPE_TONE, fmtDay, hm, brl, type Appt } from '../data';
import { payStatus, PAY_TONE, PAY_LABEL } from '../lib/payments';
import { useStore } from '../store';
import { ApptDrawer } from './ApptDrawer';
import { Avatar } from './Avatar';
import { Badge, StatusBadge } from './Badge';
import { Drawer } from './Modal';
import { PatientForm } from './PatientForm';
import { Seg } from './Seg';

export function PatientDrawer({
  id,
  onClose,
  onBook,
}: {
  id: string;
  onClose: () => void;
  onBook?: (id: string) => void;
}) {
  const { s, pat, pro } = useStore();
  const p = pat(id);
  const [tab, setTab] = useState<'hist' | 'fin'>('hist');
  const [edit, setEdit] = useState(false);
  const [openA, setOpenA] = useState<Appt | null>(null);
  const hist = s.appts
    .filter(a => a.pat === id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start);
  const pays = s.payments.filter(x => x.pat === id);
  const done = hist.filter(a => a.status === 'concluida').length,
    miss = hist.filter(a => a.status === 'faltou').length;
  return (
    <>
      <Drawer
        open
        onClose={onClose}
        title="Ficha do paciente"
        id="paciente"
        foot={
          <div className="act-row">
            <button className="btn ghost" onClick={() => setEdit(true)}>
              Editar dados
            </button>
            {onBook && s.role !== 'paciente' && (
              <button className="btn primary" onClick={() => onBook(id)}>
                <Plus size={16} />
                Agendar
              </button>
            )}
          </div>
        }
      >
        <div className="pt-head">
          <Avatar name={p.name} size={60} />
          <div>
            <b>{p.name}</b>
            <span>
              {age(p.birth)} anos · paciente desde {new Date(p.since + 'T12:00').getFullYear()}
            </span>
            <div className="alerts">
              {p.priority && <Badge tone="purple">{p.priority}</Badge>}
              <Badge tone={p.plan === 'SUS' ? 'teal' : 'blue'}>{p.plan}</Badge>
              {p.allergies && (
                <Badge tone="red">
                  <AlertTriangle size={12} />
                  {p.allergies}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="mini3">
          <div>
            <b>{done}</b>
            <span>consultas</span>
          </div>
          <div>
            <b>{miss}</b>
            <span>faltas</span>
          </div>
          <div>
            <b>{pays.filter(x => payStatus(x) !== 'pago').length}</b>
            <span>pendências</span>
          </div>
        </div>
        <dl className="dl">
          <dt>
            <Phone size={14} /> Telefone
          </dt>
          <dd>{p.phone}</dd>
          <dt>
            <User size={14} /> E-mail
          </dt>
          <dd>{p.email}</dd>
          <dt>
            <FileText size={14} /> CPF
          </dt>
          <dd>{p.doc}</dd>
        </dl>
        <Seg
          label="Seções da ficha"
          value={tab}
          onChange={setTab}
          options={[
            { v: 'hist', l: 'Histórico' },
            { v: 'fin', l: 'Financeiro' },
          ]}
        />
        {tab === 'hist' ? (
          <ul className="hist">
            {hist.slice(0, 12).map(a => (
              <li key={a.id}>
                <button onClick={() => setOpenA(a)}>
                  <i className={`hdot t-${TYPE_TONE[a.type]}`} />
                  <span className="grow">
                    <b>
                      {a.type} · {pro(a.pro).spec}
                    </b>
                    <small>
                      {fmtDay(a.date)} · {hm(a.start)} · {pro(a.pro).name}
                    </small>
                    {a.notes && <em>{a.notes}</em>}
                  </span>
                  <StatusBadge s={a.status} />
                </button>
              </li>
            ))}
            {!hist.length && <li className="muted">Sem consultas ainda.</li>}
          </ul>
        ) : (
          <ul className="hist">
            {pays.map(x => (
              <li key={x.id}>
                <div className="hrow">
                  <span className="grow">
                    <b>{x.desc}</b>
                    <small>
                      Vence {fmtDay(x.due)}
                      {x.method ? ` · ${x.method}` : ''}
                    </small>
                  </span>
                  <b>{brl(x.value)}</b>
                  <Badge tone={PAY_TONE[payStatus(x)]}>{PAY_LABEL[payStatus(x)]}</Badge>
                </div>
              </li>
            ))}
            {!pays.length && (
              <li className="muted">Atendimentos pelo SUS ou convênio — sem cobranças.</li>
            )}
          </ul>
        )}
      </Drawer>
      <PatientForm open={edit} onClose={() => setEdit(false)} initial={p} />
      {openA && <ApptDrawer a={openA} onClose={() => setOpenA(null)} />}
    </>
  );
}
