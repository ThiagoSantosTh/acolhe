import { Home, HeartHandshake, Stethoscope, Building2, ArrowRight } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Logo } from '../components/Logo';
import { type Role } from '../data';
import { useStore } from '../store';

export function Entry() {
  const { d } = useStore();
  const cards: { r: Role; I: typeof Home; t: string; p: string; tone: string; tags: string[] }[] = [
    {
      r: 'paciente',
      I: HeartHandshake,
      t: 'Sou paciente',
      p: 'Agende consultas, faça check-in pelo celular, acompanhe a fila e pague por Pix.',
      tone: 'pink',
      tags: ['Agendamento', 'Check-in', 'Pix'],
    },
    {
      r: 'profissional',
      I: Stethoscope,
      t: 'Sou profissional de saúde',
      p: 'Veja a fila do dia, chame o próximo paciente, registre a evolução e organize sua agenda.',
      tone: 'purple',
      tags: ['Fila', 'Agenda', 'Prontuário'],
    },
    {
      r: 'admin',
      I: Building2,
      t: 'Recepção e gestão',
      p: 'Agenda de toda a equipe, cadastro de pacientes, pagamentos e indicadores da clínica.',
      tone: 'blue',
      tags: ['Painel', 'Pacientes', 'Financeiro'],
    },
  ];
  return (
    <main id="conteudo" className="entry">
      <div className="entry-copy">
        <Logo size={44} />
        <h1>
          Cuidado <span className="grad">sem fila</span>.<br />
          Agenda, atendimento e pagamentos num lugar só.
        </h1>
        <p>
          Plataforma para clínicas e unidades de saúde. Escolha um perfil para explorar a
          demonstração — cada um tem o seu fluxo.
        </p>
        <div className="entry-stats">
          <div>
            <b>4</b>
            <span>passos para agendar</span>
          </div>
          <div>
            <b>3</b>
            <span>perfis de usuário</span>
          </div>
          <div>
            <b>AA</b>
            <span>WCAG 2.2</span>
          </div>
        </div>
      </div>
      <div className="entry-cards">
        {cards.map(c => (
          <button key={c.r} className="role-card" onClick={() => d({ t: 'role', role: c.r })}>
            <span className={`rc-i t-${c.tone}`}>
              <c.I size={26} aria-hidden />
            </span>
            <span className="grow">
              <b>{c.t}</b>
              <span>{c.p}</span>
              <span className="tags">
                {c.tags.map(t => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </span>
            </span>
            <ArrowRight size={20} className="rc-arrow" aria-hidden />
          </button>
        ))}
      </div>
    </main>
  );
}
