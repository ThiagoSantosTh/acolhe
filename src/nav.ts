import {
  Home,
  CalendarDays,
  CalendarPlus,
  Wallet,
  User,
  ListChecks,
  Users,
  LayoutDashboard,
} from 'lucide-react';
import { type Role } from './data';

type Item = { r: string; l: string; I: typeof Home; title?: string; sub?: string };

export const NAV: Record<Role, Item[]> = {
  paciente: [
    { r: 'inicio', l: 'Início', I: Home, title: 'Olá, Ana' },
    { r: 'consultas', l: 'Consultas', I: CalendarDays, title: 'Minhas consultas' },
    { r: 'agendar', l: 'Agendar', I: CalendarPlus, title: 'Agendar consulta' },
    { r: 'pagamentos', l: 'Pagamentos', I: Wallet, title: 'Pagamentos' },
    { r: 'perfil', l: 'Perfil', I: User, title: 'Perfil e acessibilidade' },
  ],
  profissional: [
    { r: 'hoje', l: 'Hoje', I: ListChecks, title: 'Atendimentos de hoje' },
    { r: 'agenda', l: 'Agenda', I: CalendarDays, title: 'Minha agenda' },
    { r: 'pacientes', l: 'Pacientes', I: Users, title: 'Meus pacientes' },
    { r: 'perfil', l: 'Perfil', I: User, title: 'Perfil e acessibilidade' },
  ],
  admin: [
    { r: 'painel', l: 'Painel', I: LayoutDashboard, title: 'Painel da clínica' },
    { r: 'agenda', l: 'Agenda', I: CalendarDays, title: 'Agenda da clínica' },
    { r: 'pacientes', l: 'Pacientes', I: Users, title: 'Pacientes' },
    { r: 'pagamentos', l: 'Pagamentos', I: Wallet, title: 'Pagamentos' },
    { r: 'perfil', l: 'Perfil', I: User, title: 'Perfil e acessibilidade' },
  ],
};

export const WHO: Record<Role, { name: string; sub: string; hi: string }> = {
  paciente: { name: 'Ana Beatriz Souza', sub: 'Paciente · SUS', hi: 'Olá, Ana Beatriz' },
  profissional: {
    name: 'Dra. Camila Rocha',
    sub: 'Clínica geral · CRM-BA 21458',
    hi: 'Bom dia, Dra. Camila',
  },
  admin: { name: 'Renata Lima', sub: 'Recepção e gestão', hi: 'Olá, Renata' },
};
