import { type ReactNode } from 'react';
import { CalendarClock } from 'lucide-react';
import { type Appt } from '../data';
import { ApptBlock } from './ApptBlock';
import { Empty } from './Empty';

export function DayList({
  items,
  who,
  onOpen,
  empty,
}: {
  items: Appt[];
  who: 'patient' | 'pro';
  onOpen: (a: Appt) => void;
  empty?: ReactNode;
}) {
  if (!items.length)
    return (
      <>
        {empty || (
          <Empty icon={<CalendarClock />} title="Agenda livre" text="Nenhuma consulta neste dia." />
        )}
      </>
    );
  const byHour = new Map<number, Appt[]>();
  for (const a of items) {
    const h = Math.floor(a.start / 60);
    byHour.set(h, [...(byHour.get(h) || []), a]);
  }
  return (
    <div className="daylist">
      {[...byHour].map(([h, l]) => (
        <div className="dl-row" key={h}>
          <span className="dl-h">{String(h).padStart(2, '0')}:00</span>
          <div className="dl-items">
            {l.map(a => (
              <ApptBlock key={a.id} a={a} who={who} onOpen={onOpen} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
