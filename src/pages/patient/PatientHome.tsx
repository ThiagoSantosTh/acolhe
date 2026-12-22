import { useState } from 'react';
import {
  CalendarDays,
  Clock,
  Video,
  MapPin,
  LogIn,
  Check,
  CalendarPlus,
  Wallet,
  Accessibility,
  ChevronRight,
  Bell,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ApptDrawer } from '../../components/ApptDrawer';
import { Avatar } from '../../components/Avatar';
import { StatusBadge } from '../../components/Badge';
import { SPEC_ICON } from '../../components/specIcon';
import { today, nowMin, relDay, fmtDay, hm, brl, SPECS, type Appt } from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { payStatus } from '../../lib/payments';
import { useStore } from '../../store';
import { mine } from './mine';

export function PatientHome() {
  const { s, d, go, pro, toast } = useStore();
  const m = useMobile();
  const [open, setOpen] = useState<Appt | null>(null);
  const list = mine(s.appts);
  const t = today();
  const now = nowMin();
  const next = list.find(
    a =>
      ['agendada', 'confirmada', 'checkin', 'atendimento'].includes(a.status) &&
      (a.date > t || (a.date === t && a.start + a.dur > now - 60)),
  );
  const pend = s.payments.filter(p => p.pat === 'p1' && payStatus(p) !== 'pago');
  const queue =
    next?.status === 'checkin'
      ? s.appts.filter(
          a =>
            a.pro === next.pro &&
            a.date === t &&
            a.status === 'checkin' &&
            (a.checkin ?? 0) < (next.checkin ?? 0),
        ).length + 1
      : 0;
  const r = next ? pro(next.pro) : null;
  return (
    <main className="screen">
      <section className="hero-card" aria-labelledby="nx">
        <div className="hc-top">
          <span id="nx">{next ? 'Sua próxima consulta' : 'Nenhuma consulta marcada'}</span>
          {next && <StatusBadge s={next.status} />}
        </div>
        {next && r ? (
          <>
            <div className="hc-pro">
              <Avatar name={r.name} size={m ? 48 : 56} tone="pink" />
              <div>
                <b>{r.name}</b>
                <span>
                  {r.spec} · {next.type}
                </span>
              </div>
            </div>
            <div className="hc-when">
              <div>
                <CalendarDays size={18} aria-hidden />
                <span>
                  {relDay(next.date)}, {fmtDay(next.date).split(', ')[1]}
                </span>
              </div>
              <div>
                <Clock size={18} aria-hidden />
                <span>{hm(next.start)}</span>
              </div>
              <div>
                {next.mode === 'online' ? (
                  <Video size={18} aria-hidden />
                ) : (
                  <MapPin size={18} aria-hidden />
                )}
                <span>{next.mode === 'online' ? 'Teleconsulta' : r.unit}</span>
              </div>
            </div>
            {next.status === 'checkin' ? (
              <div className="queue" role="status">
                <b>{queue}º</b>
                <span>
                  na fila de {r.name.split(' ').slice(0, 2).join(' ')}
                  <small>Avisamos por notificação quando for a sua vez.</small>
                </span>
              </div>
            ) : (
              <div className="hc-act">
                {next.date === t && next.mode === 'presencial' ? (
                  <button
                    className="btn white"
                    onClick={() => {
                      d({
                        t: 'appt',
                        id: next.id,
                        patch: { status: 'checkin', checkin: nowMin() },
                      });
                      toast('Check-in feito. Você entrou na fila.', true);
                    }}
                  >
                    <LogIn size={16} />
                    Fazer check-in
                  </button>
                ) : (
                  <button className="btn white" onClick={() => setOpen(next)}>
                    Ver detalhes
                  </button>
                )}
                {next.status === 'agendada' && (
                  <button
                    className="btn glass"
                    onClick={() => {
                      d({ t: 'appt', id: next.id, patch: { status: 'confirmada' } });
                      toast('Presença confirmada', true);
                    }}
                  >
                    <Check size={16} />
                    Confirmar presença
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <p>Marque uma consulta em menos de um minuto, com horários reais da agenda.</p>
            <button className="btn white" onClick={() => go('agendar')}>
              Agendar consulta
            </button>
          </>
        )}
      </section>
      <nav className="quick" aria-label="Atalhos">
        {[
          ['agendar', 'Agendar', CalendarPlus, 'pink'],
          ['consultas', 'Consultas', CalendarDays, 'purple'],
          ['pagamentos', 'Pagamentos', Wallet, 'blue'],
          ['perfil', 'Acessibilidade', Accessibility, 'teal'],
        ].map(([r2, l, I, tone]) => {
          const Ic = I as typeof Wallet;
          return (
            <button key={r2 as string} className="q" onClick={() => go(r2 as string)}>
              <span className={`q-i t-${tone}`}>
                <Ic size={22} aria-hidden />
              </span>
              {l as string}
            </button>
          );
        })}
      </nav>
      {pend.length > 0 && (
        <button className="banner amber" onClick={() => go('pagamentos')}>
          <Wallet size={20} aria-hidden />
          <span className="grow">
            <b>
              {pend.length} pagamento{pend.length > 1 ? 's' : ''} pendente
              {pend.length > 1 ? 's' : ''}
            </b>
            <small>{brl(pend.reduce((x, p) => x + p.value, 0))} · pague por Pix em segundos</small>
          </span>
          <ChevronRight size={18} aria-hidden />
        </button>
      )}
      <div className="cols-2">
        <section className="card">
          <div className="card-h">
            <h2>Especialidades</h2>
            <button className="link" onClick={() => go('agendar')}>
              Ver todas
            </button>
          </div>
          <div className="spec-grid">
            {SPECS.slice(0, 6).map(sp => {
              const I = SPEC_ICON[sp.icon];
              return (
                <button key={sp.id} className="spec-mini" onClick={() => go('agendar')}>
                  <I size={20} aria-hidden />
                  <span>{sp.id}</span>
                </button>
              );
            })}
          </div>
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Lembretes de saúde</h2>
          </div>
          <ul className="remind">
            <li>
              <span className="r-i t-pink">
                <Bell size={16} />
              </span>
              <span>
                <b>Leve seus exames</b>
                <small>Hemograma e perfil lipídico para o retorno com a Dra. Camila.</small>
              </span>
            </li>
            <li>
              <span className="r-i t-blue">
                <ShieldCheck size={16} />
              </span>
              <span>
                <b>Vacina da gripe</b>
                <small>Campanha aberta na Unidade Centro até 30/11.</small>
              </span>
            </li>
            <li>
              <span className="r-i t-purple">
                <Users size={16} />
              </span>
              <span>
                <b>Dependentes</b>
                <small>Agende para filhos e pais pelo mesmo perfil.</small>
              </span>
            </li>
          </ul>
        </section>
      </div>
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
