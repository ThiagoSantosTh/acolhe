import { useState } from 'react';
import {
  CalendarDays,
  Timer,
  UserCheck,
  CircleDollarSign,
  TrendingDown,
  Clock,
  Users,
  Wallet,
} from 'lucide-react';
import { ApptDrawer } from '../../components/ApptDrawer';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Empty } from '../../components/Empty';
import { Kpi } from '../../components/Kpi';
import {
  today,
  addDays,
  wd,
  fmtDay,
  PROS,
  weekStart,
  monthName,
  brl,
  dayNum,
  wdShort,
  TYPE_TONE,
  hm,
  type Appt,
} from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { payStatus } from '../../lib/payments';
import { useStore, waitNow } from '../../store';

export function AdminDash() {
  const { s, pat, go } = useStore();
  const m = useMobile();
  const t = today();
  const [open, setOpen] = useState<Appt | null>(null);
  const live = s.appts.filter(a => a.status !== 'cancelada');
  const tday = live.filter(a => a.date === t);
  const last30 = live.filter(a => a.date < t && a.date >= addDays(t, -30));
  const attend = last30.length
    ? Math.round((last30.filter(a => a.status === 'concluida').length / last30.length) * 100)
    : 0;
  const avgW = (from: number, to: number) => {
    const l = live
      .filter(
        a => a.status === 'concluida' && a.date >= addDays(t, from) && a.date < addDays(t, to),
      )
      .map(waitNow);
    return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0;
  };
  const wNow = avgW(-7, 1),
    wBefore = avgW(-21, -7);
  const month = t.slice(0, 7);
  const rec = s.payments
    .filter(p => p.status === 'pago' && (p.paidAt || '').startsWith(month))
    .reduce((a, p) => a + p.value, 0);
  const late = s.payments.filter(p => payStatus(p) === 'atrasado');
  // gráfico 14 dias
  const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13)).filter(
    dd => wd(dd) !== 0 && wd(dd) !== 6,
  );
  const bars = days.map(dd => {
    const l = live.filter(a => a.date === dd);
    return {
      dd,
      ok: l.filter(a => a.status === 'concluida' || (dd === t && a.status !== 'faltou')).length,
      miss: l.filter(a => a.status === 'faltou').length,
    };
  });
  const max = Math.max(...bars.map(b => b.ok + b.miss), 1);
  // espera por semana
  const weeks = [-35, -28, -21, -14, -7].map(o => ({
    l: fmtDay(addDays(t, o)).split(', ')[1],
    v: avgW(o, o + 7),
  }));
  const wmax = Math.max(...weeks.map(w => w.v), 1);
  const occ = PROS.map(p => {
    const cap =
      (((p.end - p.start - (p.start < 12 && p.end > 13 ? 1 : 0)) * 60) / p.slot) * p.days.length;
    const used = live.filter(
      a =>
        a.pro === p.id && a.date >= addDays(weekStart(t), 1) && a.date <= addDays(weekStart(t), 6),
    ).length;
    return { p, pct: Math.min(100, Math.round((used / cap) * 100)) };
  });
  const types = (['Primeira consulta', 'Retorno', 'Exame', 'Teleconsulta'] as const).map(ty => ({
    ty,
    n: last30.filter(a => a.type === ty).length,
  }));
  const tot = types.reduce((a, b) => a + b.n, 0) || 1;
  const queue = tday.filter(a => a.status === 'checkin').sort((a, b) => a.checkin! - b.checkin!);
  let acc = 0;
  const R = 42,
    C = 2 * Math.PI * R;
  const COL = {
    'Primeira consulta': 'var(--pink)',
    Retorno: 'var(--purple)',
    Exame: 'var(--blue)',
    Teleconsulta: 'var(--teal)',
  };
  return (
    <main className="screen">
      <div className="kpis">
        <Kpi
          icon={<CalendarDays />}
          tone="purple"
          label="Consultas hoje"
          value={String(tday.length)}
          sub={`${tday.filter(a => a.status === 'concluida').length} concluídas · ${queue.length} na espera`}
        />
        <Kpi
          icon={<Timer />}
          tone="pink"
          label="Espera média (7 dias)"
          value={`${wNow} min`}
          trend={{
            v: `${wBefore ? Math.round(((wNow - wBefore) / wBefore) * 100) : 0}%`,
            good: wNow <= wBefore,
          }}
          sub=" vs. semanas anteriores"
        />
        <Kpi
          icon={<UserCheck />}
          tone="blue"
          label="Comparecimento (30 dias)"
          value={`${attend}%`}
          sub={`${last30.filter(a => a.status === 'faltou').length} faltas no período`}
        />
        <Kpi
          icon={<CircleDollarSign />}
          tone="teal"
          label={`Recebido em ${monthName(t)}`}
          value={brl(rec)}
          sub={`${late.length} cobranças em atraso`}
        />
      </div>
      <div className="dash-grid">
        <section className="card chart-card span2">
          <div className="card-h">
            <h2>Atendimentos por dia</h2>
            <ul className="legend">
              <li>
                <i className="hdot t-purple" />
                Realizados
              </li>
              <li>
                <i className="hdot t-pink" />
                Faltas
              </li>
            </ul>
          </div>
          <div
            className="bars"
            role="img"
            aria-label={`Atendimentos nos últimos dias úteis: ${bars.map(b => `${fmtDay(b.dd)} ${b.ok} realizados e ${b.miss} faltas`).join('; ')}`}
          >
            {bars.map(b => (
              <div key={b.dd} className={`bar-c ${b.dd === t ? 'today' : ''}`}>
                <div className="bar-s">
                  <i className="b-miss" style={{ height: `${(b.miss / max) * 100}%` }} />
                  <i className="b-ok" style={{ height: `${(b.ok / max) * 100}%` }} />
                </div>
                <span>{m ? dayNum(b.dd) : `${wdShort(b.dd)} ${dayNum(b.dd)}`}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card chart-card">
          <div className="card-h">
            <h2>Tempo de espera</h2>
            <Badge tone="green">
              <TrendingDown size={12} />
              caindo
            </Badge>
          </div>
          <p className="muted sm">Média por semana, do check-in à chamada</p>
          <svg
            className="line"
            viewBox="0 0 300 140"
            role="img"
            aria-label={`Espera média por semana: ${weeks.map(w => `${w.l} ${w.v} minutos`).join(', ')}`}
          >
            <defs>
              <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#EC4899" stopOpacity=".28" />
                <stop offset="1" stopColor="#EC4899" stopOpacity="0" />
              </linearGradient>
            </defs>
            {(() => {
              const pts = weeks.map((w, i) => [20 + i * 65, 110 - (w.v / wmax) * 85]);
              const dPath = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
              return (
                <>
                  <path d={`${dPath} L${pts[4][0]},115 L20,115 Z`} fill="url(#wl)" />
                  <path
                    d={dPath}
                    fill="none"
                    stroke="#EC4899"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pts.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={p[0]}
                        cy={p[1]}
                        r="4.5"
                        fill="#fff"
                        stroke="#EC4899"
                        strokeWidth="2.5"
                      />
                      <text x={p[0]} y={p[1] - 11} textAnchor="middle" className="svg-v">
                        {weeks[i].v}′
                      </text>
                      <text x={p[0]} y="134" textAnchor="middle" className="svg-l">
                        {weeks[i].l}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Ocupação da semana</h2>
          </div>
          <ul className="occ">
            {occ.map(({ p, pct }) => (
              <li key={p.id}>
                <Avatar name={p.name} size={32} tone={p.tone} />
                <span className="grow">
                  <b>{p.name}</b>
                  <span
                    className="track"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Ocupação de ${p.name}`}
                  >
                    <i className={`t-${p.tone}`} style={{ width: pct + '%' }} />
                  </span>
                </span>
                <em>{pct}%</em>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Tipos de consulta</h2>
            <span className="muted sm">30 dias</span>
          </div>
          <div className="donut-row">
            <svg
              width="120"
              height="120"
              viewBox="0 0 120 120"
              role="img"
              aria-label={types.map(x => `${x.ty} ${Math.round((x.n / tot) * 100)}%`).join(', ')}
            >
              <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="16" />
              {types.map(x => {
                const len = (x.n / tot) * C;
                const el = (
                  <circle
                    key={x.ty}
                    cx="60"
                    cy="60"
                    r={R}
                    fill="none"
                    stroke={COL[x.ty]}
                    strokeWidth="16"
                    strokeDasharray={`${Math.max(0, len - 3)} ${C}`}
                    strokeDashoffset={-acc}
                    transform="rotate(-90 60 60)"
                    strokeLinecap="round"
                  />
                );
                acc += len;
                return el;
              })}
              <text x="60" y="58" textAnchor="middle" className="svg-big">
                {tot}
              </text>
              <text x="60" y="76" textAnchor="middle" className="svg-l">
                consultas
              </text>
            </svg>
            <ul className="dl-leg">
              {types.map(x => (
                <li key={x.ty}>
                  <i className={`hdot t-${TYPE_TONE[x.ty]}`} />
                  <span className="grow">{x.ty}</span>
                  <b>{Math.round((x.n / tot) * 100)}%</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Sala de espera agora</h2>
            <button className="link" onClick={() => go('agenda')}>
              Agenda
            </button>
          </div>
          {queue.length ? (
            <ul className="mini-ag">
              {queue.slice(0, 5).map(a => (
                <li key={a.id}>
                  <button onClick={() => setOpen(a)}>
                    <Avatar name={pat(a.pat).name} size={30} />
                    <span className="grow">
                      <b>{pat(a.pat).name}</b>
                      <small>
                        {PROS.find(p => p.id === a.pro)!.name} · {hm(a.start)}
                      </small>
                    </span>
                    <Badge tone={waitNow(a) > 20 ? 'red' : 'amber'}>
                      <Clock size={11} />
                      {waitNow(a)} min
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty
              icon={<Users />}
              title="Ninguém esperando"
              text="Check-ins de hoje aparecem aqui."
            />
          )}
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Cobranças em atraso</h2>
            <button className="link" onClick={() => go('pagamentos')}>
              Ver todas
            </button>
          </div>
          {late.length ? (
            <ul className="mini-ag">
              {late.slice(0, 4).map(p => (
                <li key={p.id}>
                  <div className="hrow">
                    <Avatar name={pat(p.pat).name} size={30} />
                    <span className="grow">
                      <b>{pat(p.pat).name}</b>
                      <small>venceu {fmtDay(p.due)}</small>
                    </span>
                    <b>{brl(p.value)}</b>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<Wallet />} title="Tudo em dia" text="Nenhuma cobrança vencida." />
          )}
        </section>
      </div>
      {open && <ApptDrawer a={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
