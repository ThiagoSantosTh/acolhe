import { useRef, useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

function useTrap(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const f = () =>
      el?.querySelectorAll<HTMLElement>(
        'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])',
      );
    setTimeout(() => {
      const first = el?.querySelector<HTMLElement>('[data-autofocus]') || f()?.[1] || f()?.[0];
      first?.focus();
    }, 30);
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab') {
        const l = f();
        if (!l || !l.length) return;
        const a = l[0],
          b = l[l.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          b.focus();
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    el?.addEventListener('keydown', k);
    return () => {
      el?.removeEventListener('keydown', k);
      prev?.focus?.();
    };
  }, [open]); // eslint-disable-line
  return ref;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  foot,
  wide,
  id,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  foot?: ReactNode;
  wide?: boolean;
  id?: string;
}) {
  const ref = useTrap(open, onClose);
  if (!open) return null;
  return (
    <div
      className="overlay"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        className={`modal ${wide ? 'wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mt"
      >
        <header className="modal-h">
          <h2 id="mt">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="modal-b">{children}</div>
        {foot && <footer className="modal-f">{foot}</footer>}
      </div>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  children,
  foot,
  id,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  foot?: ReactNode;
  id?: string;
}) {
  const ref = useTrap(open, onClose);
  if (!open) return null;
  return (
    <div
      className="overlay right"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={ref} className="drawer" role="dialog" aria-modal="true" aria-labelledby="dt">
        <header className="modal-h">
          <h2 id="dt">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="modal-b">{children}</div>
        {foot && <footer className="modal-f">{foot}</footer>}
      </div>
    </div>
  );
}
