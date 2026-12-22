import { useState, useEffect } from 'react';
import { today, type Patient } from '../data';
import { useStore } from '../store';
import { Field } from './Field';
import { Modal } from './Modal';

export function PatientForm({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial?: Patient;
}) {
  const { d, toast } = useStore();
  const blank: Patient = {
    id: '',
    name: '',
    birth: '',
    phone: '',
    email: '',
    doc: '',
    plan: 'SUS',
    allergies: '',
    since: today(),
  };
  const [f, setF] = useState<Patient>(initial || blank);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => {
    if (open) {
      setF(initial || blank);
      setErr({});
    }
  }, [open]); // eslint-disable-line
  const up = (k: keyof Patient) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });
  const phone = (v: string) => {
    const n = v.replace(/\D/g, '').slice(0, 11);
    return n.length > 6
      ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
      : n.length > 2
        ? `(${n.slice(0, 2)}) ${n.slice(2)}`
        : n;
  };
  const save = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().split(/\s+/).length < 2) e.name = 'Informe nome e sobrenome';
    if (!f.birth) e.birth = 'Informe a data de nascimento';
    else if (f.birth > today()) e.birth = 'Data no futuro';
    if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Telefone com DDD, ex.: (71) 98888-7777';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'E-mail inválido';
    setErr(e);
    if (Object.keys(e).length) return;
    d({ t: 'patient', p: { ...f, id: f.id || 'p' + Date.now(), doc: f.doc || '—' } });
    toast(
      initial ? 'Dados atualizados' : `${f.name.split(' ')[0]} cadastrada(o) com sucesso`,
      true,
    );
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar paciente' : 'Novo paciente'}
      id="novo-paciente"
      foot={
        <>
          <button className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save}>
            Salvar
          </button>
        </>
      }
    >
      <div className="form">
        <Field label="Nome completo" error={err.name}>
          <input
            data-autofocus
            value={f.name}
            onChange={up('name')}
            autoComplete="name"
            aria-invalid={!!err.name}
          />
        </Field>
        <div className="row2">
          <Field label="Data de nascimento" error={err.birth}>
            <input type="date" value={f.birth} onChange={up('birth')} aria-invalid={!!err.birth} />
          </Field>
          <Field label="Telefone" error={err.phone}>
            <input
              inputMode="tel"
              value={f.phone}
              onChange={e => setF({ ...f, phone: phone(e.target.value) })}
              placeholder="(71) 98888-7777"
              aria-invalid={!!err.phone}
            />
          </Field>
        </div>
        <Field label="E-mail (opcional)" error={err.email}>
          <input type="email" value={f.email} onChange={up('email')} />
        </Field>
        <div className="row2">
          <Field label="Cobertura">
            <select value={f.plan} onChange={up('plan')}>
              {['SUS', 'Particular', 'Unimed', 'Hapvida', 'Bradesco Saúde'].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Atendimento prioritário">
            <select
              value={f.priority || ''}
              onChange={e => setF({ ...f, priority: e.target.value || undefined })}
            >
              <option value="">Nenhum</option>
              {['Idoso (60+)', 'Gestante', 'PcD', 'Lactante'].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Alergias" hint="Separe por vírgula. Aparece em destaque para a equipe.">
          <input value={f.allergies} onChange={up('allergies')} />
        </Field>
      </div>
    </Modal>
  );
}
