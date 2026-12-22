import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { nowMin, hm, type Appt } from '../data';
import { ApptBlock } from './ApptBlock';

export type Col = {
  key: string;
  label: string;
  sub?: string;
  today?: boolean;
  muted?: boolean;
  tone?: string;
};

export function TimeGrid({
  cols,
  items,
  colOf,
  who,
  onOpen,
  onEmpty,
  from = 8,
  to = 19,
}: {
  cols: Col[];
  items: Appt[];
  colOf: (a: Appt) => string;
  who: 'patient' | 'pro';
  onOpen: (a: Appt) => void;
  onEmpty?: (col: string, m: number) => void;
  from?: number;
  to?: number;
}) {
  const H = 112;
  const [now, setNow] = useState(nowMin());
  useEffect(() => {
    const i = setInterval(() => setNow(nowMin()), 60000);
    return () => clearInterval(i);
  }, []);
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  return (
    <div
      className="tg"
      role="grid"
      aria-label="Agenda"
      style={{ ['--cols' as string]: cols.length }}
    >
      <div className="tg-head" role="row">
        <div className="tg-gmt">GMT −3</div>
        {cols.map(c => (
          <div
            role="columnheader"
            key={c.key}
            className={`tg-col-h ${c.today ? 'today' : ''} ${c.muted ? 'muted' : ''}`}
          >
            {c.sub && <span className="tg-num">{c.sub}</span>}
            <b>{c.label}</b>
          </div>
        ))}
      </div>
      <div className="tg-body" style={{ height: hours.length * H }}>
        <div className="tg-hours">
          {hours.map(h => (
            <span key={h} style={{ top: (h - from) * H }}>
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>
        {cols.map(c => (
          <div key={c.key} className={`tg-col ${c.muted ? 'muted' : ''}`} role="gridcell">
            {hours.map(h => (
              <div key={h} className="tg-line" style={{ top: (h - from) * H }} />
            ))}
            {onEmpty &&
              !c.muted &&
              hours
                .flatMap(h => [0, 30])
                .map((m, i) => {
                  const t = from * 60 + i * 30;
                  return (
                    <button
                      key={i}
                      tabIndex={-1}
                      className="tg-slot"
                      style={{ top: (i * H) / 2, height: H / 2 }}
                      onClick={() => onEmpty(c.key, t)}
                      aria-label={`Agendar às ${hm(t)} em ${c.label}`}
                    >
                      <Plus size={14} />
                    </button>
                  );
                })}
            {items
              .filter(a => colOf(a) === c.key && a.start >= from * 60 && a.start < to * 60)
              .map(a => (
                <ApptBlock
                  key={a.id}
                  a={a}
                  who={who}
                  onOpen={onOpen}
                  compact={a.dur <= 30}
                  style={{
                    position: 'absolute',
                    top: ((a.start - from * 60) / 60) * H + 3,
                    height: (a.dur / 60) * H - 6,
                    left: 6,
                    right: 6,
                  }}
                />
              ))}
            {c.today && now >= from * 60 && now < to * 60 && (
              <div className="tg-now" style={{ top: ((now - from * 60) / 60) * H }} aria-hidden>
                <i />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
