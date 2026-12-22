import { type Appt } from '../../data';

export const mine = (appts: Appt[]) => appts.filter(a => a.pat === 'p1');
