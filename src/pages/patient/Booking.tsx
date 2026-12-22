import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Star, CalendarDays } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { DateStrip } from '../../components/DateStrip';
import { Empty } from '../../components/Empty';
import { Field } from '../../components/Field';
import { Seg } from '../../components/Seg';
import { SPEC_ICON } from '../../components/specIcon';
import {
  today,
  PROS,
  freeSlots,
  nextFree,
  fmtLong,
  hm,
  SPECS,
  relDay,
  brl,
  type Pro,
  type ApptType,
  type Appt,
} from '../../data';
import { useMobile } from '../../hooks/useMobile';
import { useStore } from '../../store';

export function Booking() {
  const { s, d, go, toast } = useStore();
  const m = useMobile();
  const [step, setStep] = useState(1);
  const [spec, setSpec] = useState<string>('');
  const [pro, setPro] = useState<Pro | null>(null);
  const [date, setDate] = useState(today());
  const [slot, setSlot] = useState<number | null>(null);
  const [type, setType] = useState<ApptType>('Primeira consulta');
  const [reason, setReason] = useState('');
  const [pay, setPay] = useState<'SUS' | 'Particular'>('SUS');
  const [done, setDone] = useState<Appt | null>(null);
  const [err, setErr] = useState('');
  const pros = PROS.filter(p => p.spec === spec);
  const slots = pro ? freeSlots(s.appts, pro, date) : [];
  const STEPS = ['Especialidade', 'Profissional', 'Data e horário', 'Confirmar'];
  const pickPro = (p: Pro) => {
    setPro(p);
    const n = nextFree(s.appts, p);
    setDate(n?.date || today());
    setSlot(null);
    setStep(3);
  };
  const confirm = () => {
    if (reason.trim().length < 3) {
      setErr('Conte em poucas palavras o motivo — ajuda o profissional a se preparar.');
      return;
    }
    const a: Appt = {
      id: 'a' + Date.now(),
      pro: pro!.id,
      pat: 'p1',
      date,
      start: slot!,
      dur: pro!.slot,
      type,
      status: 'confirmada',
      mode: type === 'Teleconsulta' ? 'online' : 'presencial',
      reason: reason.trim(),
      pay,
      price: pay === 'SUS' ? 0 : pro!.price,
    };
    d({ t: 'book', a });
    toast('Consulta agendada!', true);
    setDone(a);
  };
  if (done)
    return (
      <main className="screen narrow">
        <div className="success">
          <div className="ok-ring">
            <Check size={40} aria-hidden />
          </div>
          <h1>Consulta marcada!</h1>
          <p>Enviamos a confirmação por SMS e e-mail. Você recebe um lembrete um dia antes.</p>
          <div className="sum card">
            <div className="person">
              <Avatar name={pro!.name} size={44} tone="pink" />
              <div className="grow">
                <b>{pro!.name}</b>
                <span>{pro!.spec}</span>
              </div>
            </div>
            <dl className="dl">
              <dt>Quando</dt>
              <dd>
                {fmtLong(done.date)} · {hm(done.start)}
              </dd>
              <dt>Onde</dt>
              <dd>{done.mode === 'online' ? 'Teleconsulta' : pro!.unit}</dd>
              <dt>Código</dt>
              <dd>
                <b className="mono">ACL-{done.id.slice(-5)}</b>
              </dd>
            </dl>
          </div>
          <div className="act-row center">
            <button
              className="btn ghost"
              onClick={() => {
                setDone(null);
                setStep(1);
                setSpec('');
                setPro(null);
                setReason('');
              }}
            >
              Agendar outra
            </button>
            <button className="btn primary" onClick={() => go('consultas')}>
              Ver minhas consultas
            </button>
          </div>
        </div>
      </main>
    );
  return (
    <main className="screen narrow">
      <ol className="stepper" aria-label="Etapas do agendamento">
        {STEPS.map((l, i) => (
          <li
            key={l}
            className={i + 1 < step ? 'done' : i + 1 === step ? 'on' : ''}
            aria-current={i + 1 === step ? 'step' : undefined}
          >
            <i>{i + 1 < step ? <Check size={12} /> : i + 1}</i>
            <span>{l}</span>
          </li>
        ))}
      </ol>
      {step > 1 && (
        <button className="back" onClick={() => setStep(step - 1)}>
          <ChevronLeft size={18} />
          Voltar
        </button>
      )}
      {step === 1 && (
        <section>
          <h2 className="h2">Qual especialidade você procura?</h2>
          <div className="spec-list">
            {SPECS.map(sp => {
              const I = SPEC_ICON[sp.icon];
              const n = PROS.filter(p => p.spec === sp.id).length;
              return (
                <button
                  key={sp.id}
                  className="spec"
                  onClick={() => {
                    setSpec(sp.id);
                    setStep(2);
                  }}
                >
                  <span className="spec-i">
                    <I size={24} aria-hidden />
                  </span>
                  <span className="grow">
                    <b>{sp.id}</b>
                    <small>{sp.desc}</small>
                  </span>
                  <Badge>{n} prof.</Badge>
                  <ChevronRight size={18} aria-hidden />
                </button>
              );
            })}
          </div>
        </section>
      )}
      {step === 2 && (
        <section>
          <h2 className="h2">{spec}: escolha o profissional</h2>
          <div className="pro-list">
            {pros.map(p => {
              const n = nextFree(s.appts, p);
              return (
                <button key={p.id} className="pro" onClick={() => pickPro(p)}>
                  <Avatar name={p.name} size={56} tone={p.tone} />
                  <span className="grow">
                    <b>{p.name}</b>
                    <small>
                      {p.reg} · {p.unit}
                    </small>
                    <small className="bio">{p.bio}</small>
                    <span className="pro-meta">
                      <span className="stars">
                        <Star size={14} fill="currentColor" aria-hidden />
                        {p.rating.toFixed(1)}
                      </span>
                      {n && (
                        <Badge tone="green">
                          Próximo: {relDay(n.date).toLowerCase()} {hm(n.start)}
                        </Badge>
                      )}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden />
                </button>
              );
            })}
          </div>
        </section>
      )}
      {step === 3 && pro && (
        <section>
          <h2 className="h2">Quando fica melhor?</h2>
          <div className="person card">
            <Avatar name={pro.name} size={44} tone={pro.tone} />
            <div className="grow">
              <b>{pro.name}</b>
              <span>
                {pro.spec} · {pro.unit}
              </span>
            </div>
          </div>
          <DateStrip
            value={date}
            onChange={x => {
              setDate(x);
              setSlot(null);
            }}
            days={m ? 14 : 21}
          />
          <p className="muted sm" aria-live="polite">
            {fmtLong(date)} ·{' '}
            {slots.length ? `${slots.length} horários livres` : 'sem atendimento neste dia'}
          </p>
          {slots.length ? (
            <div className="slot-groups">
              {[
                ['Manhã', 0, 720],
                ['Tarde', 720, 1440],
              ].map(([l, a, b]) => {
                const g = slots.filter(x => x >= (a as number) && x < (b as number));
                return g.length ? (
                  <div key={l as string}>
                    <h3>{l as string}</h3>
                    <div className="slots">
                      {g.map(x => (
                        <button
                          key={x}
                          className={`slot ${slot === x ? 'on' : ''}`}
                          aria-pressed={slot === x}
                          onClick={() => setSlot(x)}
                        >
                          {hm(x)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          ) : (
            <Empty
              icon={<CalendarDays />}
              title="Sem horários neste dia"
              text={`${pro.name.split(' ').slice(0, 2).join(' ')} atende ${pro.days.map(x => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][x]).join(', ')}.`}
            />
          )}
          <div className="sticky-cta">
            <button
              className="btn primary block"
              disabled={slot === null}
              onClick={() => setStep(4)}
            >
              {slot === null ? 'Escolha um horário' : `Continuar com ${hm(slot)}`}
            </button>
          </div>
        </section>
      )}
      {step === 4 && pro && slot !== null && (
        <section>
          <h2 className="h2">Confira e confirme</h2>
          <div className="card sum">
            <div className="person">
              <Avatar name={pro.name} size={44} tone={pro.tone} />
              <div className="grow">
                <b>{pro.name}</b>
                <span>{pro.spec}</span>
              </div>
              <button className="link" onClick={() => setStep(3)}>
                Alterar
              </button>
            </div>
            <div className="sum-when">
              <CalendarDays size={18} aria-hidden />
              <b>{fmtLong(date)}</b>
              <span>às {hm(slot)}</span>
            </div>
          </div>
          <div className="form">
            <Field group label="Tipo de atendimento">
              <Seg
                label="Tipo de atendimento"
                value={type}
                onChange={setType}
                options={[
                  { v: 'Primeira consulta', l: 'Presencial' },
                  { v: 'Teleconsulta', l: 'Teleconsulta' },
                ]}
              />
            </Field>
            <Field label="Motivo da consulta" error={err}>
              <textarea
                rows={3}
                value={reason}
                onChange={e => {
                  setReason(e.target.value);
                  setErr('');
                }}
                placeholder="Ex.: dor de cabeça há 2 semanas"
                aria-invalid={!!err}
              />
            </Field>
            <Field group label="Cobertura">
              <div className="radio-cards">
                {(
                  [
                    ['SUS', 'SUS', 'Gratuito com Cartão Nacional de Saúde'],
                    [
                      'Particular',
                      'Particular',
                      `${brl(pro.price)} · Pix ou cartão após a consulta`,
                    ],
                  ] as const
                ).map(([v, l, h]) => (
                  <button
                    key={v}
                    role="radio"
                    aria-checked={pay === v}
                    className={`rc ${pay === v ? 'on' : ''}`}
                    onClick={() => setPay(v)}
                  >
                    <i aria-hidden />
                    <span>
                      <b>{l}</b>
                      <small>{h}</small>
                    </span>
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <div className="sticky-cta">
            <button className="btn primary block" onClick={confirm}>
              Confirmar agendamento
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
