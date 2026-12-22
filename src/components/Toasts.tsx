import { useStore } from '../store';

export function Toasts() {
  const { toasts, close } = useStore();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map(t => (
        <div className="toast" key={t.id}>
          <span>{t.msg}</span>
          {t.undo && (
            <button
              onClick={() => {
                t.undo!();
                close(t.id);
              }}
            >
              Desfazer
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
