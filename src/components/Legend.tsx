import { TYPE_TONE } from '../data';

export const Legend = () => (
  <ul className="legend" aria-label="Legenda">
    {(['Primeira consulta', 'Retorno', 'Exame', 'Teleconsulta'] as const).map(t => (
      <li key={t}>
        <i className={`hdot t-${TYPE_TONE[t]}`} />
        {t}
      </li>
    ))}
  </ul>
);
