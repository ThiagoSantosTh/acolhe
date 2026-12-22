import { useStore } from '../store';
import { Seg } from './Seg';
import { Switch } from './Switch';

export function A11yPanel() {
  const { s, d } = useStore();
  const a = s.a11y;
  return (
    <div className="a11y" aria-label="Preferências de acessibilidade">
      <div className="a11y-size">
        <span>
          <b>Tamanho do texto</b>
          <small>Aumenta textos e botões em todo o app</small>
        </span>
        <Seg
          label="Tamanho do texto"
          value={String(a.scale)}
          onChange={v => d({ t: 'a11y', patch: { scale: Number(v) } })}
          options={[
            { v: '1', l: 'A' },
            { v: '1.15', l: <span style={{ fontSize: '1.15em' }}>A</span> },
            { v: '1.3', l: <span style={{ fontSize: '1.3em' }}>A</span> },
          ]}
        />
      </div>
      <Switch
        on={a.contrast}
        onChange={v => d({ t: 'a11y', patch: { contrast: v } })}
        label="Alto contraste"
        hint="Cores mais fortes e bordas visíveis"
      />
      <Switch
        on={a.dark}
        onChange={v => d({ t: 'a11y', patch: { dark: v } })}
        label="Modo escuro"
        hint="Menos brilho à noite"
      />
      <Switch
        on={a.motion}
        onChange={v => d({ t: 'a11y', patch: { motion: v } })}
        label="Reduzir animações"
        hint="Remove transições e movimentos"
      />
      <Switch
        on={a.dyslexia}
        onChange={v => d({ t: 'a11y', patch: { dyslexia: v } })}
        label="Leitura facilitada"
        hint="Mais espaço entre letras e linhas"
      />
    </div>
  );
}
