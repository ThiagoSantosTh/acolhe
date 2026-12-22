import { type ReactNode } from 'react';
import { STATUS_TONE, STATUS_LABEL, type Status } from '../data';

export function Badge({
  tone = 'neutral',
  children,
  dot,
}: {
  tone?: string;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span className={`badge b-${tone}`}>
      {dot && <i className="dot" />}
      {children}
    </span>
  );
}

export const StatusBadge = ({ s }: { s: Status }) => (
  <Badge tone={STATUS_TONE[s]} dot>
    {STATUS_LABEL[s]}
  </Badge>
);
