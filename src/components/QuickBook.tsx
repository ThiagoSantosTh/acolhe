import { useState, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import { today, PROS, freeSlots, relDay, hm, type ApptType, type PayKind } from '../data';
import { useStore } from '../store';
import { Avatar } from './Avatar';
import { Field } from './Field';
import { Modal } from './Modal';
import { Seg } from './Seg';

export function QuickBook({
  open,
  onClose,
  preset,
}: {
  open: boolean;
  onClose: () => void;
  preset?: { pro?: string; date?: string; start?: number; pat?: string };
}) {
  const { s, d, toast, pat } = useStore();
  const [patId, setPat] = useState(preset?.pat || '');
  const [q, setQ] = useState('');
  const [proId, setPro] = useState(preset?.pro || 'd1');
  const [date, setDate] = useState(preset?.date || today());
  const [start, setStart] = useState<number | ''>(preset?.start ?? '');
  const [type, setType] = useState<ApptType>('Retorno');
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => {
    if (open) {
      setPat(preset?.pat || '');
      setPro(preset?.pro || 'd1');
      setDate(preset?.date || today());
      setStart(preset?.start ?? '');
      setErr({});
      setQ('');
    }
  }, [open]); // eslint-disable-line
  const r = PROS.find(p => p.id === proId)!;
  const slots = useMemo(() => {
    const f = freeSlots(s.appts, r, date);
    return start !== '' && !f.includes(start) && date >= today()
      ? [start, ...f].sort((a, b) => a - b)
      : f;
  }, [s.appts, proId, date, start]); // eslint-disable-line
  const found =
    q.length > 1
      ? s.patients.filter(p => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5)
      : [];
  const save = () => {
    const e: Record<string, string> = {};
    if (!patId) e.pat = 'Escolha o paciente';
    if (start === '') e.start = 'Escolha um horário livre';
    setErr(e);
    if (Object.keys(e).length) return;
    const p = pat(patId);
    const pay: PayKind =
      p.plan === 'SUS' ? 'SUS' : p.plan === 'Particular' ? 'Particular' : 'Convênio';
    d({
      t: 'book',
      a: {
        id: 'a' + Date.now(),
        pro: proId,
        pat: patId,
        date,
        start: start as number,
        dur: r.slot,
        type,
        status: 'confirmada',
        mode: type === 'Teleconsulta' ? 'online' : 'presencial',
        reason: 'Agendado pela recepção',
        pay,
        price: pay === 'SUS' ? 0 : r.price,
      },
    });
    toast(
      `Consulta agendada: ${p.name.split(' ')[0]}, ${relDay(date).toLowerCase()} às ${hm(start as number)}`,
      true,
    );
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Novo agendamento"
      id="novo-agendamento"
      foot={
        <>
          <button className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save}>
            Agendar consulta
          </button>
        </>
      }
    >
      <div className="form">
        <Field group label="Paciente" error={err.pat}>
          {patId ? (
            <div className="picked">
              <Avatar name={pat(patId).name} size={32} />
              <span className="grow">
                <b>{pat(patId).name}</b>
                <small>{pat(patId).plan}</small>
              </span>
              <button className="btn sm ghost" onClick={() => setPat('')}>
                Trocar
              </button>
            </div>
          ) : (
            <div className="combo">
              <div className="input-i">
                <Search size={16} aria-hidden />
                <input
                  data-autofocus
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Buscar por nome"
                  aria-autocomplete="list"
                />
              </div>
              {found.length > 0 && (
                <ul className="combo-l" role="listbox">
                  {found.map(p => (
                    <li key={p.id}>
                      <button role="option" aria-selected={false} onClick={() => setPat(p.id)}>
                        <Avatar name={p.name} size={28} />
                        {p.name}
                        <small>{p.plan}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Field>
        <div className="row2">
          <Field label="Profissional">
            <select
              value={proId}
              onChange={e => {
                setPro(e.target.value);
                setStart('');
              }}
            >
              {PROS.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.spec}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Data">
            <input
              type="date"
              value={date}
              min={today()}
              onChange={e => {
                setDate(e.target.value);
                setStart('');
              }}
            />
          </Field>
        </div>
        <Field group label="Horário" error={err.start}>
          {slots.length ? (
            <div className="slots">
              {slots.map(m => (
                <button
                  key={m}
                  className={`slot ${start === m ? 'on' : ''}`}
                  aria-pressed={start === m}
                  onClick={() => setStart(m)}
                >
                  {hm(m)}
                </button>
              ))}
            </div>
          ) : (
            <p className="muted sm">
              Sem horários livres neste dia. {r.name.split(' ').slice(0, 2).join(' ')} atende{' '}
              {r.days.map(x => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][x]).join(', ')}.
            </p>
          )}
        </Field>
        <Field group label="Tipo">
          <Seg
            label="Tipo de consulta"
            value={type}
            onChange={setType}
            options={(['Primeira consulta', 'Retorno', 'Exame', 'Teleconsulta'] as ApptType[]).map(
              v => ({ v, l: v === 'Primeira consulta' ? '1ª consulta' : v }),
            )}
          />
        </Field>
      </div>
    </Modal>
  );
}
