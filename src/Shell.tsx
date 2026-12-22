import { useState, useEffect } from 'react';
import { Accessibility, Bell, LogOut, RotateCcw } from 'lucide-react';
import { A11yPanel } from './components/A11yPanel';
import { Avatar } from './components/Avatar';
import { Badge } from './components/Badge';
import { Logo } from './components/Logo';
import { Modal } from './components/Modal';
import { fmtLong, today, PROS } from './data';
import { useMobile } from './hooks/useMobile';
import { NAV, WHO } from './nav';
import { AdminAgenda } from './pages/admin/AdminAgenda';
import { AdminDash } from './pages/admin/AdminDash';
import { AdminPayments } from './pages/admin/AdminPayments';
import { Booking } from './pages/patient/Booking';
import { MyAppts } from './pages/patient/MyAppts';
import { PatientHome } from './pages/patient/PatientHome';
import { PatientPayments } from './pages/patient/PatientPayments';
import { Patients } from './pages/Patients';
import { ProAgenda } from './pages/professional/ProAgenda';
import { ProToday } from './pages/professional/ProToday';
import { useStore, HOME } from './store';

export function Shell() {
  const { s, d, go } = useStore();
  const role = s.role!;
  const items = NAV[role];
  const [a11y, setA11y] = useState(false);
  const mobile = useMobile();
  const cur = items.find(i => i.r === s.route) || items[0];
  useEffect(() => {
    if (!items.some(i => i.r === s.route)) go(HOME[role]);
  }, [s.route, role]); // eslint-disable-line
  useEffect(() => {
    document.querySelector('.main-scroll')?.scrollTo(0, 0);
  }, [s.route]);
  const who = WHO[role];
  const body = (() => {
    switch (`${role}:${cur.r}`) {
      case 'paciente:inicio':
        return <PatientHome />;
      case 'paciente:agendar':
        return <Booking key={s.route} />;
      case 'paciente:consultas':
        return <MyAppts />;
      case 'paciente:pagamentos':
        return <PatientPayments />;
      case 'profissional:hoje':
        return <ProToday />;
      case 'profissional:agenda':
        return <ProAgenda />;
      case 'profissional:pacientes':
        return <Patients />;
      case 'admin:painel':
        return <AdminDash />;
      case 'admin:agenda':
        return <AdminAgenda />;
      case 'admin:pacientes':
        return <Patients />;
      case 'admin:pagamentos':
        return <AdminPayments />;
      default:
        return Profile();
    }
  })();
  const title = cur.r === 'inicio' ? who.hi : cur.title;
  return (
    <>
      <header className="top">
        <Logo size={mobile ? 32 : 36} />
        <nav className="pills" aria-label="Navegação principal">
          {items.map(i => (
            <button
              key={i.r}
              className={i.r === cur.r ? 'on' : ''}
              aria-current={i.r === cur.r ? 'page' : undefined}
              onClick={() => go(i.r)}
            >
              {i.r === cur.r && (
                <span className="pill-i">
                  <i.I size={16} aria-hidden />
                </span>
              )}
              {i.l}
            </button>
          ))}
        </nav>
        <div className="top-r">
          <button className="icon-btn" onClick={() => setA11y(true)} aria-label="Acessibilidade">
            <Accessibility size={18} />
          </button>
          <button className="icon-btn has-dot" aria-label="Notificações, 2 novas">
            <Bell size={18} />
          </button>
          <button className="me" onClick={() => go('perfil')} aria-label={`Perfil de ${who.name}`}>
            <Avatar
              name={who.name}
              size={mobile ? 34 : 38}
              tone={role === 'paciente' ? 'pink' : role === 'profissional' ? 'purple' : 'blue'}
            />
            {!mobile && (
              <span>
                <b>{who.name}</b>
                <small>{who.sub}</small>
              </span>
            )}
          </button>
        </div>
      </header>
      <div className="main-scroll" id="conteudo" tabIndex={-1}>
        <div className="page-h">
          <div>
            <p className="hi">
              {cur.r === 'inicio'
                ? fmtLong(today())[0].toUpperCase() + fmtLong(today()).slice(1)
                : `${who.hi},`}
            </p>
            <h1>{title}</h1>
          </div>
        </div>
        {body}
      </div>
      <nav className="tabbar" aria-label="Navegação principal">
        {items.map(i => {
          const fab = role === 'paciente' && i.r === 'agendar';
          return (
            <button
              key={i.r}
              className={`${i.r === cur.r ? 'on' : ''} ${fab ? 'fab' : ''}`}
              aria-current={i.r === cur.r ? 'page' : undefined}
              onClick={() => go(i.r)}
            >
              <span className="tb-i">
                <i.I size={fab ? 24 : 21} aria-hidden />
              </span>
              {!fab && <span>{i.l}</span>}
              {fab && <span className="sr">{i.l}</span>}
            </button>
          );
        })}
      </nav>
      <Modal open={a11y} onClose={() => setA11y(false)} title="Acessibilidade" id="acessibilidade">
        <A11yPanel />
      </Modal>
    </>
  );
  function Profile() {
    return (
      <main className="screen narrow">
        <section className="card prof">
          <Avatar
            name={who.name}
            size={64}
            tone={role === 'paciente' ? 'pink' : role === 'profissional' ? 'purple' : 'blue'}
          />
          <div>
            <b>{who.name}</b>
            <span>{who.sub}</span>
            {role === 'profissional' && <span>{PROS[0].unit} · seg a sex, 8h–17h</span>}
            {role === 'paciente' && <span>Cartão SUS 7008 •••• 2214</span>}
          </div>
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Acessibilidade</h2>
            <Badge tone="purple">WCAG 2.2 AA</Badge>
          </div>
          <A11yPanel />
        </section>
        <section className="card">
          <div className="card-h">
            <h2>Demonstração</h2>
          </div>
          <div className="act-col">
            <button className="btn ghost block" onClick={() => d({ t: 'role', role: null })}>
              <LogOut size={16} />
              Trocar de perfil
            </button>
            <button className="btn ghost block" onClick={() => d({ t: 'reset' })}>
              <RotateCcw size={16} />
              Restaurar dados de exemplo
            </button>
          </div>
        </section>
      </main>
    );
  }
}
