import { today, addDays, fmtLong, wdShort, dayNum } from '../data';

export function DateStrip({
  value,
  onChange,
  days = 14,
  start,
}: {
  value: string;
  onChange: (d: string) => void;
  days?: number;
  start?: string;
}) {
  const s = start || today();
  return (
    <div className="strip" role="listbox" aria-label="Escolha o dia">
      {Array.from({ length: days }, (_, i) => addDays(s, i)).map(d => (
        <button
          key={d}
          role="option"
          aria-selected={d === value}
          className={`strip-d ${d === value ? 'on' : ''} ${d === today() ? 'is-today' : ''}`}
          onClick={() => onChange(d)}
          aria-label={fmtLong(d)}
        >
          <small>{wdShort(d)}</small>
          <b>{dayNum(d)}</b>
        </button>
      ))}
    </div>
  );
}
