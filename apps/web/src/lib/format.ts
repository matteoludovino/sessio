import type { Mode, Role, Status } from './types';

export const STATUS_LABEL: Record<Status, string> = {
  scheduled: 'Agendada',
  confirmed: 'Confirmada',
  completed: 'Realizada',
  no_show: 'Falta',
  cancelled: 'Cancelada',
  late_cancelled: 'Cancelada fora do prazo',
};

/** Each state's strong colour (dots, badges), from the theme's tokens: right in light and dark. */
export const STATUS_COLOR: Record<Status, string> = {
  scheduled: 'var(--status-scheduled-border)',
  confirmed: 'var(--status-confirmed-border)',
  completed: 'var(--status-completed-border)',
  no_show: 'var(--status-no-show-border)',
  cancelled: 'var(--status-cancelled-border)',
  late_cancelled: 'var(--status-late-cancelled-border)',
};

/** The CSS class that paints a calendar event in its state's soft fill, border and text. */
export const STATUS_CLASS: Record<Status, string> = {
  scheduled: 'ev-scheduled',
  confirmed: 'ev-confirmed',
  completed: 'ev-completed',
  no_show: 'ev-no-show',
  cancelled: 'ev-cancelled',
  late_cancelled: 'ev-late-cancelled',
};

export const ROLE_LABEL: Record<Role, string> = { owner: 'Proprietária(o)', reception: 'Recepção', psychologist: 'Psicóloga(o)' };
export const MODE_LABEL: Record<Mode, string> = { in_person: 'Presencial', online: 'Online' };
export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function formatDateTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function formatTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone, hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function formatDate(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone, day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
}

/** Brazilian timezones, by the name people use for them. */
export const TIMEZONE_LABEL: Record<string, string> = {
  'America/Sao_Paulo': 'Brasília (São Paulo, Rio, Sul, Nordeste)',
  'America/Manaus': 'Amazonas (Manaus)',
  'America/Cuiaba': 'Mato Grosso (Cuiabá)',
  'America/Belem': 'Pará (Belém)',
  'America/Fortaleza': 'Ceará (Fortaleza)',
  'America/Recife': 'Pernambuco (Recife)',
  'America/Rio_Branco': 'Acre (Rio Branco)',
  'America/Noronha': 'Fernando de Noronha',
};
export const timezoneLabel = (tz: string) => TIMEZONE_LABEL[tz] ?? tz;
