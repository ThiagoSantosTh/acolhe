import { today, type Payment } from '../data';

export const payStatus = (p: Payment) =>
  p.status === 'pendente' && p.due < today() ? 'atrasado' : p.status;

export const PAY_TONE = { pago: 'green', pendente: 'amber', atrasado: 'red' } as const;

export const PAY_LABEL = { pago: 'Pago', pendente: 'Pendente', atrasado: 'Em atraso' } as const;
