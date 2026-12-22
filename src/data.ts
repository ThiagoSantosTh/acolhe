export type Role = 'paciente' | 'profissional' | 'admin';
export type Tone = 'pink' | 'purple' | 'blue' | 'teal' | 'amber';
export type ApptType = 'Primeira consulta' | 'Retorno' | 'Exame' | 'Teleconsulta';
export type Status =
  'agendada' | 'confirmada' | 'checkin' | 'atendimento' | 'concluida' | 'faltou' | 'cancelada';
export type PayKind = 'SUS' | 'Convênio' | 'Particular';
export type PayStatus = 'pago' | 'pendente' | 'atrasado';

export type Pro = {
  id: string;
  name: string;
  spec: string;
  tone: Tone;
  reg: string;
  unit: string;
  days: number[];
  start: number;
  end: number;
  slot: number;
  price: number;
  rating: number;
  bio: string;
};
export type Patient = {
  id: string;
  name: string;
  birth: string;
  phone: string;
  email: string;
  doc: string;
  plan: string;
  allergies: string;
  since: string;
  priority?: string;
};
export type Appt = {
  id: string;
  pro: string;
  pat: string;
  date: string;
  start: number;
  dur: number;
  type: ApptType;
  status: Status;
  mode: 'presencial' | 'online';
  reason: string;
  pay: PayKind;
  price: number;
  checkin?: number;
  called?: number;
  notes?: string;
};
export type Payment = {
  id: string;
  appt: string;
  pat: string;
  value: number;
  due: string;
  status: PayStatus;
  method?: string;
  paidAt?: string;
  desc: string;
};

export const TYPE_TONE: Record<ApptType, Tone> = {
  'Primeira consulta': 'pink',
  Retorno: 'purple',
  Exame: 'blue',
  Teleconsulta: 'teal',
};
export const STATUS_LABEL: Record<Status, string> = {
  agendada: 'Agendada',
  confirmada: 'Confirmada',
  checkin: 'Aguardando',
  atendimento: 'Em atendimento',
  concluida: 'Concluída',
  faltou: 'Faltou',
  cancelada: 'Cancelada',
};
export const STATUS_TONE: Record<Status, string> = {
  agendada: 'neutral',
  confirmada: 'blue',
  checkin: 'amber',
  atendimento: 'purple',
  concluida: 'green',
  faltou: 'red',
  cancelada: 'neutral',
};

export const SPECS = [
  { id: 'Clínica geral', icon: 'stethoscope', desc: 'Check-up, sintomas e encaminhamentos' },
  { id: 'Cardiologia', icon: 'heart', desc: 'Coração, pressão e exames' },
  { id: 'Pediatria', icon: 'baby', desc: 'Crianças de 0 a 12 anos' },
  { id: 'Dermatologia', icon: 'sparkles', desc: 'Pele, cabelo e unhas' },
  { id: 'Psicologia', icon: 'brain', desc: 'Saúde mental e terapia' },
  { id: 'Nutrição', icon: 'apple', desc: 'Alimentação e reeducação' },
] as const;

export const PROS: Pro[] = [
  {
    id: 'd1',
    name: 'Dra. Camila Rocha',
    spec: 'Clínica geral',
    tone: 'purple',
    reg: 'CRM-BA 21458',
    unit: 'Unidade Centro',
    days: [1, 2, 3, 4, 5],
    start: 8,
    end: 17,
    slot: 30,
    price: 180,
    rating: 4.9,
    bio: 'Medicina de família, 12 anos de experiência em atenção primária.',
  },
  {
    id: 'd2',
    name: 'Dr. Rafael Mendes',
    spec: 'Cardiologia',
    tone: 'pink',
    reg: 'CRM-BA 18233',
    unit: 'Unidade Centro',
    days: [1, 3, 5],
    start: 8,
    end: 16,
    slot: 30,
    price: 260,
    rating: 4.8,
    bio: 'Cardiologista clínico, foco em hipertensão e prevenção.',
  },
  {
    id: 'd3',
    name: 'Dra. Juliana Prado',
    spec: 'Pediatria',
    tone: 'blue',
    reg: 'CRM-BA 25510',
    unit: 'Unidade Pituba',
    days: [1, 2, 4, 5],
    start: 9,
    end: 18,
    slot: 30,
    price: 220,
    rating: 5.0,
    bio: 'Pediatra, acompanha crianças desde o primeiro mês.',
  },
  {
    id: 'd4',
    name: 'Dr. Marcos Lima',
    spec: 'Dermatologia',
    tone: 'teal',
    reg: 'CRM-BA 19877',
    unit: 'Unidade Pituba',
    days: [2, 4],
    start: 8,
    end: 15,
    slot: 30,
    price: 240,
    rating: 4.7,
    bio: 'Dermatologia clínica e prevenção ao câncer de pele.',
  },
  {
    id: 'd5',
    name: 'Beatriz Nunes',
    spec: 'Psicologia',
    tone: 'purple',
    reg: 'CRP-03 11420',
    unit: 'Online e Centro',
    days: [1, 2, 3, 4],
    start: 10,
    end: 19,
    slot: 60,
    price: 160,
    rating: 4.9,
    bio: 'Psicóloga clínica, terapia cognitivo-comportamental.',
  },
  {
    id: 'd6',
    name: 'Paulo Santana',
    spec: 'Nutrição',
    tone: 'amber',
    reg: 'CRN-5 8741',
    unit: 'Unidade Centro',
    days: [2, 3, 5],
    start: 8,
    end: 14,
    slot: 30,
    price: 150,
    rating: 4.8,
    bio: 'Nutricionista, reeducação alimentar e doenças crônicas.',
  },
];

const NAMES = [
  'Ana Beatriz Souza',
  'Carlos Eduardo Lima',
  'Fernanda Oliveira',
  'João Pedro Santos',
  'Mariana Costa',
  'Rafaela Almeida',
  'Lucas Ferreira',
  'Patrícia Gomes',
  'Gabriel Ribeiro',
  'Juliana Martins',
  'Thiago Araújo',
  'Camila Barbosa',
  'Pedro Henrique Dias',
  'Larissa Cardoso',
  'Bruno Teixeira',
  'Isabela Rocha',
  'Felipe Moreira',
  'Amanda Nascimento',
  'Rodrigo Pires',
  'Letícia Freitas',
  'Vinícius Castro',
  'Beatriz Lopes',
  'Gustavo Mendes',
  'Natália Vieira',
  'Daniel Correia',
  'Sofia Batista',
  'Mateus Farias',
  'Helena Cunha',
];
const PLANS = [
  'SUS',
  'SUS',
  'Unimed',
  'Particular',
  'Hapvida',
  'SUS',
  'Bradesco Saúde',
  'Particular',
];
const REASONS = [
  'Dor de cabeça frequente',
  'Check-up anual',
  'Resultado de exames',
  'Pressão alta',
  'Acompanhamento',
  'Manchas na pele',
  'Ansiedade',
  'Reeducação alimentar',
  'Febre e tosse',
  'Retorno de tratamento',
  'Dor no peito ao esforço',
  'Consulta de rotina',
];

export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const today = () => iso(new Date());
export const nowMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
export const hm = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const WD = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const WDS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MO = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
export const wd = (s: string) => parse(s).getDay();
export const wdName = (s: string) => WD[wd(s)];
export const wdShort = (s: string) => WDS[wd(s)];
export const dayNum = (s: string) => parse(s).getDate();
export const monthName = (s: string) => MO[parse(s).getMonth()];
export const fmtDay = (s: string) => {
  const d = parse(s);
  return `${WDS[d.getDay()]}, ${d.getDate()} de ${MO[d.getMonth()].slice(0, 3)}`;
};
export const fmtLong = (s: string) => {
  const d = parse(s);
  return `${WD[d.getDay()]}, ${d.getDate()} de ${MO[d.getMonth()]}`;
};
export const relDay = (s: string) => {
  const t = today();
  if (s === t) return 'Hoje';
  if (s === addDays(t, 1)) return 'Amanhã';
  if (s === addDays(t, -1)) return 'Ontem';
  return fmtDay(s);
};
export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const initials = (n: string) =>
  n
    .replace(/^(Dra?\.)\s/, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
export const age = (b: string) => {
  const d = parse(b),
    t = new Date();
  let a = t.getFullYear() - d.getFullYear();
  if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate()))
    a--;
  return a;
};
export const weekStart = (s: string) => addDays(s, -wd(s));

export function seed() {
  const r = rng(42);
  const pick = <T>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const t = today();
  const patients: Patient[] = NAMES.map((n, i) => {
    const y = i === 0 ? 1994 : 1950 + Math.floor(r() * 68);
    const plan = i === 0 ? 'SUS' : pick(PLANS);
    return {
      id: 'p' + (i + 1),
      name: n,
      birth: `${y}-${pad(1 + Math.floor(r() * 12))}-${pad(1 + Math.floor(r() * 27))}`,
      phone: `(71) 9${8000 + Math.floor(r() * 1999)}-${1000 + Math.floor(r() * 8999)}`,
      email: n.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '@email.com',
      doc: `${100 + Math.floor(r() * 899)}.***.***-${pad(Math.floor(r() * 99))}`,
      plan,
      allergies: r() < 0.25 ? pick(['Dipirona', 'Penicilina', 'Lactose', 'Frutos do mar']) : '',
      since: addDays(t, -Math.floor(30 + r() * 900)),
      priority: y < 1962 ? 'Idoso (60+)' : i === 7 ? 'Gestante' : i === 12 ? 'PcD' : undefined,
    };
  });
  const appts: Appt[] = [];
  let id = 1;
  const now = nowMin();
  for (let off = -42; off <= 14; off++) {
    const date = addDays(t, off);
    const w = wd(date);
    for (const p of PROS) {
      if (!p.days.includes(w)) continue;
      for (let m = p.start * 60; m < p.end * 60; m += p.slot) {
        if (m >= 12 * 60 && m < 13 * 60) continue;
        const fill = off < 0 ? 0.72 : off === 0 ? 0.8 : Math.max(0.2, 0.7 - off * 0.035);
        if (r() > fill) continue;
        const pat = patients[1 + Math.floor(r() * (patients.length - 1))];
        const type: ApptType =
          p.spec === 'Psicologia' && r() < 0.5
            ? 'Teleconsulta'
            : r() < 0.35
              ? 'Primeira consulta'
              : r() < 0.7
                ? 'Retorno'
                : r() < 0.85
                  ? 'Exame'
                  : 'Teleconsulta';
        const pay: PayKind =
          pat.plan === 'SUS' ? 'SUS' : pat.plan === 'Particular' ? 'Particular' : 'Convênio';
        let status: Status = 'agendada';
        let checkin: number | undefined, called: number | undefined;
        const past = off < 0 || (off === 0 && m + p.slot <= now);
        if (past) {
          const x = r();
          status = x < 0.86 ? 'concluida' : x < 0.95 ? 'faltou' : 'cancelada';
          if (status === 'concluida') {
            const wait = Math.round(
              Math.max(3, 12 + Math.max(0, -off - 7) * 0.75 + (r() - 0.5) * 12),
            );
            checkin = m - 10;
            called = m - 10 + wait;
          }
        } else if (off === 0 && m <= now + 60) {
          status = r() < 0.7 ? 'checkin' : 'confirmada';
          if (status === 'checkin') checkin = Math.min(now - 2, m - 5 - Math.floor(r() * 15));
        } else
          status =
            off <= 2
              ? r() < 0.7
                ? 'confirmada'
                : 'agendada'
              : r() < 0.3
                ? 'confirmada'
                : 'agendada';
        appts.push({
          id: 'a' + id++,
          pro: p.id,
          pat: pat.id,
          date,
          start: m,
          dur: p.slot,
          type,
          status,
          mode: type === 'Teleconsulta' ? 'online' : 'presencial',
          reason: pick(REASONS),
          pay,
          price: pay === 'SUS' ? 0 : p.price,
          checkin,
          called,
          notes:
            status === 'concluida' && r() < 0.5
              ? 'Paciente orientado. Retorno em 30 dias com exames.'
              : undefined,
        });
      }
    }
  }
  // agenda da paciente principal (Ana)
  const ana = (
    date: string,
    start: number,
    pro: string,
    type: ApptType,
    status: Status,
    reason: string,
    notes?: string,
  ) => {
    const p = PROS.find(x => x.id === pro)!;
    for (let i = appts.length - 1; i >= 0; i--)
      if (appts[i].pro === pro && appts[i].date === date && appts[i].start === start)
        appts.splice(i, 1);
    appts.push({
      id: 'a' + id++,
      pro,
      pat: 'p1',
      date,
      start,
      dur: p.slot,
      type,
      status,
      mode: type === 'Teleconsulta' ? 'online' : 'presencial',
      reason,
      pay: 'Particular',
      price: p.price,
      notes,
      ...(status === 'concluida' ? { checkin: start - 10, called: start + 2 } : {}),
    });
  };
  const nextWork = (from: number, days: number[]) => {
    for (let i = from; i < from + 10; i++) {
      const d = addDays(t, i);
      if (days.includes(wd(d))) return d;
    }
    return addDays(t, from);
  };
  ana(
    nextWork(-18, PROS[0].days),
    9 * 60,
    'd1',
    'Primeira consulta',
    'concluida',
    'Dor de cabeça frequente',
    'Solicitado hemograma e perfil lipídico. Retorno com resultados.',
  );
  ana(nextWork(-7, PROS[1].days), 10 * 60 + 30, 'd2', 'Exame', 'concluida', 'Eletrocardiograma');
  ana(nextWork(1, PROS[0].days), 9 * 60 + 30, 'd1', 'Retorno', 'confirmada', 'Resultado de exames');
  ana(nextWork(6, PROS[4].days), 15 * 60, 'd5', 'Teleconsulta', 'agendada', 'Ansiedade');
  appts.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const payments: Payment[] = [];
  let pid = 1;
  for (const a of appts) {
    if (a.pay !== 'Particular' || a.status === 'cancelada' || a.status === 'faltou') continue;
    if (a.date > t) continue;
    const p = PROS.find(x => x.id === a.pro)!;
    const isAna = a.pat === 'p1';
    const due = addDays(a.date, 5);
    const status: PayStatus = isAna
      ? a.type === 'Exame'
        ? 'pendente'
        : 'pago'
      : a.date < addDays(t, -6)
        ? r() < 0.96
          ? 'pago'
          : 'atrasado'
        : r() < 0.5
          ? 'pago'
          : 'pendente';
    payments.push({
      id: 'f' + pid++,
      appt: a.id,
      pat: a.pat,
      value: a.price,
      due,
      status,
      method:
        status === 'pago'
          ? pick(['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'])
          : undefined,
      paidAt: status === 'pago' ? a.date : undefined,
      desc: `${a.type} · ${p.spec}`,
    });
  }
  return { patients, appts, payments };
}

export function freeSlots(appts: Appt[], pro: Pro, date: string) {
  if (!pro.days.includes(wd(date))) return [] as number[];
  const t = today();
  if (date < t) return [];
  const taken = new Set(
    appts
      .filter(a => a.pro === pro.id && a.date === date && a.status !== 'cancelada')
      .map(a => a.start),
  );
  const out: number[] = [];
  const now = nowMin();
  for (let m = pro.start * 60; m < pro.end * 60; m += pro.slot) {
    if (m >= 12 * 60 && m < 13 * 60) continue;
    if (date === t && m <= now + 30) continue;
    if (!taken.has(m)) out.push(m);
  }
  return out;
}
export const nextFree = (appts: Appt[], pro: Pro) => {
  const t = today();
  for (let i = 0; i < 20; i++) {
    const d = addDays(t, i);
    const s = freeSlots(appts, pro, d);
    if (s.length) return { date: d, start: s[0] };
  }
  return null;
};
