import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Clock, LogOut, type LucideIcon, Menu, Send, Settings, ShieldCheck, Users, UsersRound, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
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

type NavItem = (typeof NAV)[number];

/** Navigation and the signed-in user, shared by the desktop sidebar and the mobile drawer. */
function SidebarBody({ items, onSignOut }: { items: NavItem[]; onSignOut: () => void }) {
  const { user } = useSession();
  return (
    <>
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
          <button type="button" onClick={onSignOut} className={sidebarTextButton}>
            <LogOut className="size-4 shrink-0" aria-hidden />
            Sair
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * The mobile menu: the sidebar sliding in from the left. A native <dialog> gives focus trapping,
 * Esc and a backdrop; a tap on the backdrop or a navigation closes it.
 */
function MobileDrawer({
  open,
  onClose,
  onNavigate,
  items,
  onSignOut,
}: {
  open: boolean;
  /** Esc, the close button or the backdrop. */
  onClose: () => void;
  /** A link was followed. */
  onNavigate: () => void;
  items: NavItem[];
  onSignOut: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => onNavigate(), [pathname, onNavigate]);
  return (
    <dialog
      ref={ref}
      id="mobile-menu"
      aria-label="Menu"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-sidebar p-0 text-sidebar-foreground backdrop:bg-charcoal/50 md:hidden"
    >
      <div className="flex h-full flex-col px-3 py-5">
        <div className="flex items-center justify-between px-2">
          <Logo variant="light" className="text-sidebar-foreground" />
          <button type="button" onClick={onClose} aria-label="Fechar menu" className={sidebarButton}>
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <SidebarBody items={items} onSignOut={onSignOut} />
      </div>
    </dialog>
  );
}

export function Layout() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  // Dismissed by hand: focus goes back to the button that opened it.
  const dismissMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);
  const items = NAV.filter((item) => item.roles.includes(user.role));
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
        </div>
        <SidebarBody items={items} onSignOut={() => signOut.mutate()} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
          <Logo size="sm" variant="light" className="text-sidebar-foreground" />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={sidebarButton}
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </header>
        <MobileDrawer open={menuOpen} onClose={dismissMenu} onNavigate={closeMenu} items={items} onSignOut={() => signOut.mutate()} />
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
