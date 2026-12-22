import { useEffect } from 'react';
import { Clock3, Accessibility, ShieldCheck, Monitor, Smartphone } from 'lucide-react';
import { Logo } from './components/Logo';
import { Toasts } from './components/Toasts';
import { MobileCtx } from './hooks/useMobile';
import { useWide } from './hooks/useWide';
import { Entry } from './pages/Entry';
import { Shell } from './Shell';
import { useStore } from './store';

export default function App() {
  const { s, d } = useStore();
  const w = useWide();
  const small = w < 820;
  const framed = !small && s.device === 'mobile';
  const mobile = small || framed;
  const a = s.a11y;
  const cls = `app ${mobile ? 'm' : 'w'} ${framed ? 'framed' : ''} ${a.contrast ? 'hc' : ''} ${a.dark ? 'dark' : ''} ${a.motion ? 'rm' : ''} ${a.dyslexia ? 'dys' : ''}`;
  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * a.scale}px`;
  }, [a.scale]);
  const app = (
    <MobileCtx.Provider value={mobile}>
      <div className={cls} data-device={mobile ? 'mobile' : 'web'}>
        <a href="#conteudo" className="skip">
          Pular para o conteúdo
        </a>
        {s.role ? <Shell /> : <Entry />}
        <Toasts />
      </div>
    </MobileCtx.Provider>
  );
  return (
    <>
      {framed ? (
        <div className="stage">
          <div className="stage-copy">
            <Logo size={40} />
            <h1>Acolhe no celular</h1>
            <p>
              Mesmo sistema, pensado para o polegar: agenda do dia, check-in, fila em tempo real e
              pagamento por Pix.
            </p>
            <ul>
              <li>
                <Clock3 size={16} />
                Check-in sem balcão
              </li>
              <li>
                <Accessibility size={16} />
                Texto grande, contraste e leitor de tela
              </li>
              <li>
                <ShieldCheck size={16} />
                Dados de saúde protegidos (LGPD)
              </li>
            </ul>
          </div>
          <div className="phone">
            <div className="notch" />
            {app}
          </div>
        </div>
      ) : (
        app
      )}
      {!small && (
        <div className="devsw" role="radiogroup" aria-label="Visualizar como">
          <button
            role="radio"
            aria-checked={!framed}
            className={!framed ? 'on' : ''}
            onClick={() => d({ t: 'device', d: 'web' })}
          >
            <Monitor size={16} />
            Web
          </button>
          <button
            role="radio"
            aria-checked={framed}
            className={framed ? 'on' : ''}
            onClick={() => d({ t: 'device', d: 'mobile' })}
          >
            <Smartphone size={16} />
            Mobile
          </button>
        </div>
      )}
    </>
  );
}
