import { useState, type ReactNode } from 'react';
import {
  LogIn,
  Video,
  Check,
  Play,
  UserX,
  Wallet,
  RefreshCw,
  X as XIcon,
  CalendarClock,
  Clock,
  FileText,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import {
  today,
  nowMin,
  TYPE_TONE,
  brl,
  fmtLong,
  hm,
  age,
  fmtDay,
  type Appt,
  type Role,
} from '../data';
import { payStatus, PAY_TONE, PAY_LABEL } from '../lib/payments';
import { useStore, waitNow } from '../store';
import { Avatar } from './Avatar';
import { StatusBadge, Badge } from './Badge';
import { Field } from './Field';
import { Drawer, Modal } from './Modal';
import { PatientDrawer } from './PatientDrawer';

export function ApptDrawer({
  a,
  onClose,
  onReschedule,
}: {
  a: Appt | null;
  onClose: () => void;
  onReschedule?: (a: Appt) => void;
}) {
  const { s, d, pat, pro, toast } = useStore();
  const [finish, setFinish] = useState(false);
  const [notes, setNotes] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [openPat, setOpenPat] = useState<string | null>(null);
  if (!a) return null;
  const live = s.appts.find(x => x.id === a.id) || a;
  const p = pat(live.pat),
    r = pro(live.pro),
    role = s.role as Role;
  const pay = s.payments.find(x => x.appt === live.id);
  const set = (patch: Partial<Appt>, msg: string) => {
    d({ t: 'appt', id: live.id, patch });
    toast(msg, true);
  };
  const isToday = live.date === today();
  const open = ['agendada', 'confirmada'].includes(live.status);
  const actions: ReactNode[] = [];
  if (role === 'paciente') {
    if (isToday && open && live.mode === 'presencial')
      actions.push(
        <button
          key="ci"
          className="btn primary"
          onClick={() =>
            set({ status: 'checkin', checkin: nowMin() }, 'Check-in feito. Você entrou na fila.')
          }
        >
          <LogIn size={16} />
          Fazer check-in
        </button>,
      );
    if (isToday && live.mode === 'online' && open)
      actions.push(
        <button
          key="tv"
          className="btn primary"
          onClick={() => toast('Abrindo a sala da teleconsulta…')}
        >
          <Video size={16} />
          Entrar na teleconsulta
        </button>,
      );
    if (live.status === 'agendada')
      actions.push(
        <button
          key="cf"
          className="btn soft"
          onClick={() => set({ status: 'confirmada' }, 'Presença confirmada')}
        >
          <Check size={16} />
          Confirmar presença
        </button>,
      );
  } else if (role === 'profissional') {
    if (live.status === 'checkin')
      actions.push(
        <button
          key="ch"
          className="btn primary"
          onClick={() =>
            set(
              { status: 'atendimento', called: nowMin() },
              `${p.name.split(' ')[0]} foi chamada para o consultório`,
            )
          }
        >
          <Play size={16} />
          Chamar paciente
        </button>,
      );
    if (live.status === 'atendimento')
      actions.push(
        <button
          key="fi"
          className="btn primary"
          onClick={() => {
            setNotes(live.notes || '');
            setFinish(true);
          }}
        >
          <Check size={16} />
          Finalizar atendimento
        </button>,
      );
    if (open && isToday)
      actions.push(
        <button
          key="nf"
          className="btn ghost"
          onClick={() => set({ status: 'faltou' }, 'Falta registrada')}
        >
          <UserX size={16} />
          Registrar falta
        </button>,
      );
  } else {
    if (open && isToday)
      actions.push(
        <button
          key="ci"
          className="btn primary"
          onClick={() =>
            set({ status: 'checkin', checkin: nowMin() }, 'Chegada registrada na recepção')
          }
        >
          <LogIn size={16} />
          Registrar chegada
        </button>,
      );
    if (live.status === 'agendada')
      actions.push(
        <button
          key="cf"
          className="btn soft"
          onClick={() => set({ status: 'confirmada' }, 'Consulta confirmada')}
        >
          <Check size={16} />
          Confirmar
        </button>,
      );
    if (pay && payStatus(pay) !== 'pago')
      actions.push(
        <button
          key="pg"
          className="btn soft"
          onClick={() => {
            d({ t: 'pay', id: pay.id, method: 'Pix' });
            toast('Pagamento registrado (Pix)', true);
          }}
        >
          <Wallet size={16} />
          Registrar pagamento
        </button>,
      );
  }
  if (open && role !== 'profissional' && onReschedule)
    actions.push(
      <button key="rs" className="btn ghost" onClick={() => onReschedule(live)}>
        <RefreshCw size={16} />
        Remarcar
      </button>,
    );
  if (open && role !== 'profissional')
    actions.push(
      <button key="cc" className="btn ghost danger" onClick={() => setConfirmCancel(true)}>
        <XIcon size={16} />
        Cancelar
      </button>,
    );
  const wait = waitNow(live);
  return (
    <>
      <Drawer
        open
        onClose={onClose}
        title={live.type}
        id="consulta"
        foot={actions.length ? <div className="act-row">{actions}</div> : undefined}
      >
        <div className="ad-top">
          <StatusBadge s={live.status} />
          <Badge tone={TYPE_TONE[live.type]}>
            {live.mode === 'online' ? 'Online' : 'Presencial'}
          </Badge>
          {live.pay !== 'Particular' ? (
            <Badge>{live.pay === 'SUS' ? 'SUS · gratuito' : 'Convênio'}</Badge>
          ) : (
            <Badge>{brl(live.price)}</Badge>
          )}
        </div>
        <div className="ad-when">
          <CalendarClock size={20} aria-hidden />
          <div>
            <b>{fmtLong(live.date)[0].toUpperCase() + fmtLong(live.date).slice(1)}</b>
            <span>
              {hm(live.start)} às {hm(live.start + live.dur)}
            </span>
          </div>
        </div>
        {(live.status === 'checkin' || live.status === 'atendimento') && (
          <div className="ad-wait" role="status">
            <Clock size={18} aria-hidden />
            <span>
              {live.status === 'checkin'
                ? `Aguardando há ${wait} min`
                : `Em atendimento · esperou ${wait} min`}
            </span>
          </div>
        )}
        <div className="person">
          <Avatar name={role === 'paciente' ? r.name : p.name} size={48} />
          <div className="grow">
            <b>{role === 'paciente' ? r.name : p.name}</b>
            <span>
              {role === 'paciente' ? `${r.spec} · ${r.reg}` : `${age(p.birth)} anos · ${p.plan}`}
            </span>
          </div>
          {role !== 'paciente' && (
            <button className="btn sm ghost" onClick={() => setOpenPat(p.id)}>
              <FileText size={14} />
              Prontuário
            </button>
          )}
        </div>
        {role !== 'paciente' && (p.priority || p.allergies) && (
          <div className="alerts">
            {p.priority && <Badge tone="purple">Prioridade · {p.priority}</Badge>}
            {p.allergies && (
              <Badge tone="red">
                <AlertTriangle size={12} />
                Alergia: {p.allergies}
              </Badge>
            )}
          </div>
        )}
        <dl className="dl">
          {role !== 'paciente' && (
            <>
              <dt>Profissional</dt>
              <dd>{r.name}</dd>
            </>
          )}
          <dt>Local</dt>
          <dd>{live.mode === 'online' ? 'Teleconsulta (link enviado por SMS)' : r.unit}</dd>
          <dt>Motivo</dt>
          <dd>{live.reason}</dd>
          {pay && (
            <>
              <dt>Pagamento</dt>
              <dd>
                <Badge tone={PAY_TONE[payStatus(pay)]}>{PAY_LABEL[payStatus(pay)]}</Badge>{' '}
                {brl(pay.value)}
              </dd>
            </>
          )}
          {live.notes && (
            <>
              <dt>Anotações</dt>
              <dd>{live.notes}</dd>
            </>
          )}
        </dl>
        {role === 'paciente' && open && live.mode === 'presencial' && (
          <div className="tip">
            <MapPin size={16} aria-hidden />
            <span>
              Chegue 10 minutos antes e faça o check-in pelo app — você acompanha a fila sem
              precisar ficar no balcão.
            </span>
          </div>
        )}
      </Drawer>
      <Modal
        open={finish}
        onClose={() => setFinish(false)}
        title="Finalizar atendimento"
        foot={
          <>
            <button className="btn ghost" onClick={() => setFinish(false)}>
              Voltar
            </button>
            <button
              className="btn primary"
              onClick={() => {
                setFinish(false);
                set({ status: 'concluida', notes: notes || undefined }, 'Atendimento finalizado');
                onClose();
              }}
            >
              Salvar e finalizar
            </button>
          </>
        }
      >
        <Field label="Evolução / anotações" hint="Visível apenas para profissionais de saúde.">
          <textarea
            data-autofocus
            rows={5}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Queixa, conduta, prescrições, retorno…"
          />
        </Field>
      </Modal>
      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancelar consulta?"
        foot={
          <>
            <button className="btn ghost" onClick={() => setConfirmCancel(false)}>
              Manter
            </button>
            <button
              className="btn danger-solid"
              onClick={() => {
                setConfirmCancel(false);
                set({ status: 'cancelada' }, 'Consulta cancelada. O horário voltou para a agenda.');
                onClose();
              }}
            >
              Cancelar consulta
            </button>
          </>
        }
      >
        <p className="muted">
          O horário de <b>{hm(live.start)}</b> em <b>{fmtDay(live.date)}</b> fica livre para outro
          paciente. Você pode desfazer logo em seguida.
        </p>
      </Modal>
      {openPat && <PatientDrawer id={openPat} onClose={() => setOpenPat(null)} />}
    </>
  );
}
