import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Clock, LogOut, type LucideIcon, Send, Settings, ShieldCheck, Users, UsersRound } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { api } from '../lib/api';
import { ROLE_LABEL } from '../lib/format';
import { useSession } from '../lib/session';
import type { Role } from '../lib/types';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const NAV: { to: string; label: string; icon: LucideIcon; roles: Role[] }[] = [
  { to: '/agenda', label: 'Agenda', icon: CalendarDays, roles: ['owner', 'reception', 'psychologist'] },
  { to: '/pacientes', label: 'Pacientes', icon: Users, roles: ['owner', 'reception', 'psychologist'] },
  { to: '/equipe', label: 'Equipe', icon: UsersRound, roles: ['owner', 'reception'] },
  { to: '/disponibilidade', label: 'Disponibilidade', icon: Clock, roles: ['owner', 'reception', 'psychologist'] },
  { to: '/caixa-de-saida', label: 'Caixa de saída', icon: Send, roles: ['owner', 'reception'] },
  { to: '/configuracoes', label: 'Configurações', icon: Settings, roles: ['owner'] },
  { to: '/auditoria', label: 'Auditoria', icon: ShieldCheck, roles: ['owner'] },
];

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

const sidebarButton =
  'flex size-9 items-center justify-center rounded-sm text-sidebar-muted transition hover:bg-sidebar-active hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-ring';

const sidebarTextButton =
  'flex items-center gap-2 whitespace-nowrap rounded-sm px-2 py-2 text-xs font-medium text-sidebar-muted transition hover:bg-sidebar-active hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-ring';

export function Layout() {
  const { user, clinic } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = NAV.filter((item) => item.roles.includes(user.role));
  const current = items.find((i) => pathname.startsWith(i.to))?.to ?? '';
  const client = useQueryClient();
  const signOut = useMutation({
    mutationFn: () => api.post('/auth/sign-out'),
    onSettled: () => {
      client.clear();
      navigate('/entrar', { replace: true });
    },
  });
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-sidebar px-3 py-6 text-sidebar-foreground md:flex">
        <div className="px-2">
          <Logo variant="light" className="text-sidebar-foreground" />
          <p className="mt-2 truncate text-xs text-sidebar-muted">{clinic.name}</p>
        </div>
        <nav aria-label="Navegação principal" className="mt-8 flex flex-1 flex-col gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-ring ${
                  isActive ? 'bg-sidebar-active text-sidebar-foreground' : 'text-sidebar-muted hover:bg-sidebar-active/60 hover:text-sidebar-foreground'
                }`
              }
            >
              <Icon className="size-4.5 shrink-0" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-border px-2 pt-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-active text-xs font-semibold" aria-hidden>
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-muted">{ROLE_LABEL[user.role]}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            <ThemeToggle showLabel className={sidebarTextButton} />
            <button type="button" onClick={() => signOut.mutate()} className={sidebarTextButton}>
              <LogOut className="size-4 shrink-0" aria-hidden />
              Sair
            </button>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
          <Logo size="sm" variant="light" className="text-sidebar-foreground" />
          <select
            aria-label="Navegação"
            className="ml-auto rounded-sm border border-sidebar-border bg-sidebar-active px-2 py-1.5 text-sm text-sidebar-foreground"
            onChange={(e) => navigate(e.target.value)}
            value={current}
          >
            <option value="" disabled>
              Menu
            </option>
            {items.map((i) => (
              <option key={i.to} value={i.to}>
                {i.label}
              </option>
            ))}
          </select>
          <ThemeToggle className={sidebarButton} />
          <button type="button" onClick={() => signOut.mutate()} aria-label="Sair" title="Sair" className={sidebarButton}>
            <LogOut className="size-4 shrink-0" aria-hidden />
          </button>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
