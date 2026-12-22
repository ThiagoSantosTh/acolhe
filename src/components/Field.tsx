import { type ReactNode } from 'react';

export function Field({
  label,
  error,
  children,
  hint,
  group,
}: {
  label: string;
  error?: string;
  children: ReactNode;
  hint?: string;
  group?: boolean;
}) {
  const inner = (
    <>
      {group ? <span id={'g-' + label.replace(/\W/g, '')}>{label}</span> : <span>{label}</span>}
      {children}
      {error ? (
        <small className="ferr" role="alert">
          {error}
        </small>
      ) : hint ? (
        <small>{hint}</small>
      ) : null}
    </>
  );
  return group ? (
    <div
      role="group"
      aria-labelledby={'g-' + label.replace(/\W/g, '')}
      className={`field ${error ? 'err' : ''}`}
    >
      {inner}
    </div>
  ) : (
    <label className={`field ${error ? 'err' : ''}`}>{inner}</label>
  );
}
