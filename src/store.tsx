import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  seed,
  today,
  nowMin,
  type Appt,
  type Patient,
  type Payment,
  type Role,
  PROS,
  addDays,
} from './data';

export type A11y = {
  scale: number;
  contrast: boolean;
  motion: boolean;
  dark: boolean;
  dyslexia: boolean;
};
export type State = {
  role: Role | null;
  route: string;
  appts: Appt[];
  patients: Patient[];
  payments: Payment[];
  a11y: A11y;
  device: 'auto' | 'mobile' | 'web';
  v: number;
};
type Act =
  | { t: 'role'; role: Role | null }
  | { t: 'go'; route: string }
  | { t: 'book'; a: Appt }
  | { t: 'appt'; id: string; patch: Partial<Appt> }
  | { t: 'patient'; p: Patient }
  | { t: 'pay'; id: string; method: string }
  | { t: 'a11y'; patch: Partial<A11y> }
  | { t: 'device'; d: State['device'] }
  | { t: 'reset' }
  | { t: 'restore'; s: State };

const KEY = 'acolhe-v1';
export const HOME: Record<Role, string> = {
  paciente: 'inicio',
  profissional: 'hoje',
  admin: 'painel',
};
function fresh(): State {
  return {
    role: null,
    route: 'entrar',
    ...seed(),
    a11y: { scale: 1, contrast: false, motion: false, dark: false, dyslexia: false },
    device: 'auto',
    v: 1,
  };
}
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.v === 1 && s.seedDay === today()) return s;
  } catch {
    /* sem storage */
  }
  return fresh();
}

function reducer(s: State, a: Act): State {
  switch (a.t) {
    case 'role':
      return { ...s, role: a.role, route: a.role ? HOME[a.role] : 'entrar' };
    case 'go':
      return { ...s, route: a.route };
    case 'book': {
      const p = PROS.find(x => x.id === a.a.pro)!;
      const payments =
        a.a.pay === 'Particular'
          ? [
              ...s.payments,
              {
                id: 'f' + Date.now(),
                appt: a.a.id,
                pat: a.a.pat,
                value: a.a.price,
                due: addDays(a.a.date, 5),
                status: 'pendente' as const,
                desc: `${a.a.type} · ${p.spec}`,
              },
            ]
          : s.payments;
      return {
        ...s,
        appts: [...s.appts, a.a].sort((x, y) => x.date.localeCompare(y.date) || x.start - y.start),
        payments,
      };
    }
    case 'appt':
      return { ...s, appts: s.appts.map(x => (x.id === a.id ? { ...x, ...a.patch } : x)) };
    case 'patient':
      return {
        ...s,
        patients: s.patients.some(p => p.id === a.p.id)
          ? s.patients.map(p => (p.id === a.p.id ? a.p : p))
          : [a.p, ...s.patients],
      };
    case 'pay':
      return {
        ...s,
        payments: s.payments.map(p =>
          p.id === a.id ? { ...p, status: 'pago', method: a.method, paidAt: today() } : p,
        ),
      };
    case 'a11y':
      return { ...s, a11y: { ...s.a11y, ...a.patch } };
    case 'device':
      return { ...s, device: a.d };
    case 'reset':
      return {
        ...fresh(),
        role: s.role,
        route: s.role ? HOME[s.role] : 'entrar',
        a11y: s.a11y,
        device: s.device,
      };
    case 'restore':
      return a.s;
  }
}

export type Toast = { id: number; msg: string; undo?: () => void };
type Ctx = {
  s: State;
  d: (a: Act) => void;
  go: (r: string) => void;
  toast: (msg: string, undo?: boolean) => void;
  toasts: Toast[];
  close: (id: number) => void;
  pat: (id: string) => Patient;
  pro: (id: string) => (typeof PROS)[number];
  me: { pat: string; pro: string; name: string };
};
const C = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(C);

export function Provider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const prev = useRef<State>(s);
  const last = useRef<State>(s);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...s, seedDay: today() }));
    } catch {
      /* ok */
    }
    prev.current = last.current;
    last.current = s;
  }, [s]);
  useEffect(() => {
    const h = () => {
      const r = location.hash.replace('#', '');
      if (r && r !== s.route && s.role) d({ t: 'go', route: r });
    };
    addEventListener('hashchange', h);
    return () => removeEventListener('hashchange', h);
  }, [s.route, s.role]);
  useEffect(() => {
    if (location.hash.replace('#', '') !== s.route) history.replaceState(null, '', '#' + s.route);
  }, [s.route]);
  const value = useMemo<Ctx>(() => {
    const pm = new Map(s.patients.map(p => [p.id, p]));
    return {
      s,
      d,
      toasts,
      go: (route: string) => {
        d({ t: 'go', route });
      },
      toast: (msg: string, undo?: boolean) => {
        const id = Date.now() + Math.random();
        const snap = last.current;
        setToasts(t => [
          ...t.slice(-2),
          { id, msg, undo: undo ? () => d({ t: 'restore', s: snap }) : undefined },
        ]);
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 5000);
      },
      close: (id: number) => setToasts(t => t.filter(x => x.id !== id)),
      pat: (id: string) => pm.get(id)!,
      pro: (id: string) => PROS.find(p => p.id === id)!,
      me: {
        pat: 'p1',
        pro: 'd1',
        name:
          s.role === 'paciente'
            ? 'Ana Beatriz'
            : s.role === 'profissional'
              ? 'Dra. Camila'
              : 'Renata',
      },
    };
  }, [s, toasts]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const waitNow = (a: Appt) =>
  a.checkin !== undefined ? Math.max(0, (a.called ?? nowMin()) - a.checkin) : 0;
