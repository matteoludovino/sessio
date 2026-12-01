import { useMutation } from '@tanstack/react-query';
import { type FormEvent, type ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Alert, Button, Field, Input } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { useRefreshSession } from '../lib/session';
import { BellRing, CalendarDays, LockKeyhole, type LucideIcon, Repeat, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';

/** What the product does, each line backed by the code (see the README and docs/adr). */
const HIGHLIGHTS: { icon: LucideIcon; text: string }[] = [
  { icon: CalendarDays, text: 'Agenda por psicóloga(o) e por sala' },
  { icon: Repeat, text: 'Sessões recorrentes, semanais ou quinzenais' },
  { icon: BellRing, text: 'Lembretes com confirmação pelo paciente' },
  { icon: LockKeyhole, text: 'Prontuário cifrado (AES-256-GCM), visível só para quem escreveu' },
  { icon: ShieldCheck, text: 'Conflitos de horário barrados pelo próprio banco de dados' },
];

/** Sign-in, sign-up and invitations: the brand on the left (large screens), the form on the right. */
function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="relative hidden overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        {/* Soft curves in the background, echoing the symbol. */}
        <div aria-hidden className="pointer-events-none absolute -right-32 -bottom-40 size-[34rem] rounded-full bg-sage/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-mint/10 blur-3xl" />
        <Logo variant="light" size="lg" className="relative text-sidebar-foreground" />
        <p className="relative mt-2 text-sm text-sidebar-muted">Agende. Cuide. Acompanhe.</p>
        <div className="relative my-auto max-w-md py-8">
          <h2 className="text-3xl leading-tight font-semibold">
            Mais tempo para o que realmente importa: <span className="text-mint">o cuidado.</span>
          </h2>
          <p className="mt-3 text-sidebar-muted">Tecnologia e organização para uma rotina clínica mais tranquila.</p>
          <ul className="mt-8 space-y-2.5">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-sidebar-active text-mint">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <Logo size="md" className="text-primary-hover lg:hidden dark:text-foreground" />
            <h1 className="mt-6 text-2xl font-semibold text-foreground lg:mt-0">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          </div>
          <div className="rounded-lg border border-border bg-surface p-6 shadow-soft">{children}</div>
          <div className="mt-6 flex justify-center">
            <ThemeToggle
              showLabel
              className="flex items-center gap-2 rounded-sm px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-surface-muted hover:text-foreground"
            />
          </div>
        </div>
      </section>
    </main>
  );
}

/** The demo deployment (VITE_DEMO_MODE=true) offers its shared accounts; they mirror the API's seed. */
const DEMO = import.meta.env.VITE_DEMO_MODE === 'true';
const DEMO_PASSWORD = 'sessio-demo-2026';
const DEMO_ACCOUNTS = [
  { email: 'helena@equilibrio.test', name: 'Helena', role: 'Proprietária', sees: 'tudo da clínica, menos prontuários' },
  { email: 'julia@equilibrio.test', name: 'Júlia', role: 'Recepção', sees: 'agenda de todos e pacientes' },
  { email: 'rafael@equilibrio.test', name: 'Rafael', role: 'Psicólogo', sees: 'a própria agenda e os prontuários dele' },
  { email: 'marina@equilibrio.test', name: 'Marina', role: 'Psicóloga', sees: 'a própria agenda e os prontuários dela' },
];

function DemoAccounts({ busy, onPick }: { busy: boolean; onPick: (email: string) => void }) {
  return (
    <div className="mt-6 border-t border-border pt-5">
      <p className="text-sm font-medium text-foreground">Demonstração: entre com um clique</p>
      <p className="mt-0.5 text-xs text-muted">Dados fictícios, que voltam ao estado inicial toda madrugada.</p>
      <div className="mt-3 grid gap-2">
        {DEMO_ACCOUNTS.map((a) => (
          <button
            key={a.email}
            disabled={busy}
            onClick={() => onPick(a.email)}
            className="rounded-sm border border-border px-3 py-2.5 text-left text-sm transition hover:border-primary hover:bg-primary-soft disabled:opacity-50"
          >
            <span className="font-medium text-foreground">{a.name}</span> <span className="text-muted">· {a.role}</span>
            <span className="block text-xs text-muted">Vê {a.sees}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const formData = (e: FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

export function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const refresh = useRefreshSession();
  const signIn = useMutation({
    mutationFn: (body: Record<string, string>) => api.post('/auth/sign-in', body),
    onSuccess: async () => {
      await refresh();
      navigate((location.state as { from?: string } | null)?.from ?? '/agenda', { replace: true });
    },
  });
  return (
    <AuthShell title="Bem-vindo ao seu espaço" subtitle="Entre para ver a agenda da sua clínica.">
      <form className="space-y-4" onSubmit={(e) => (e.preventDefault(), signIn.mutate(formData(e)))}>
        <Field label="E-mail">{(id) => <Input id={id} name="email" type="email" autoComplete="email" required />}</Field>
        <Field label="Senha">{(id) => <Input id={id} name="password" type="password" autoComplete="current-password" required />}</Field>
        {signIn.error && <Alert>{signIn.error.message}</Alert>}
        <Button type="submit" className="w-full" busy={signIn.isPending}>
          Entrar
        </Button>
      </form>
      {DEMO && <DemoAccounts busy={signIn.isPending} onPick={(email) => signIn.mutate({ email, password: DEMO_PASSWORD })} />}
      <p className="mt-6 text-center text-sm text-muted">
        Nova clínica? <Link className="font-medium text-primary hover:underline" to="/criar-clinica">Crie sua conta</Link>
      </p>
    </AuthShell>
  );
}

export function SignUp() {
  const navigate = useNavigate();
  const refresh = useRefreshSession();
  const signUp = useMutation({
    mutationFn: (body: Record<string, string>) => api.post('/auth/sign-up', body),
    onSuccess: async () => {
      await refresh();
      navigate('/agenda', { replace: true });
    },
  });
  return (
    <AuthShell title="Criar clínica" subtitle="Você será a pessoa proprietária da conta">
      <form className="space-y-4" onSubmit={(e) => (e.preventDefault(), signUp.mutate(formData(e)))}>
        <Field label="Nome da clínica">{(id) => <Input id={id} name="clinicName" required minLength={2} />}</Field>
        <Field label="Seu nome">{(id) => <Input id={id} name="name" autoComplete="name" required minLength={2} />}</Field>
        <Field label="E-mail">{(id) => <Input id={id} name="email" type="email" autoComplete="email" required />}</Field>
        <Field label="Senha" hint="Pelo menos 12 caracteres. Uma frase funciona bem.">
          {(id) => <Input id={id} name="password" type="password" autoComplete="new-password" required minLength={12} />}
        </Field>
        {signUp.error && <Alert>{signUp.error.message}</Alert>}
        <Button type="submit" className="w-full" busy={signUp.isPending}>
          Criar clínica
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Já tem conta? <Link className="font-medium text-primary hover:underline" to="/entrar">Entrar</Link>
      </p>
    </AuthShell>
  );
}

export function AcceptInvitation() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const refresh = useRefreshSession();
  const [mismatch, setMismatch] = useState(false);
  const accept = useMutation({
    mutationFn: (password: string) => api.post('/invitations/accept', { token, password }),
    onSuccess: async () => {
      await refresh();
      navigate('/agenda', { replace: true });
    },
  });
  return (
    <AuthShell title="Aceitar convite" subtitle="Crie sua senha para entrar na equipe">
      {!token ? (
        <Alert>Link de convite incompleto. Abra o link do e-mail novamente.</Alert>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const { password, confirm } = formData(e);
            setMismatch(password !== confirm);
            if (password === confirm) accept.mutate(password);
          }}
        >
          <Field label="Senha" hint="Pelo menos 12 caracteres.">
            {(id) => <Input id={id} name="password" type="password" autoComplete="new-password" required minLength={12} />}
          </Field>
          <Field label="Repita a senha">{(id) => <Input id={id} name="confirm" type="password" autoComplete="new-password" required />}</Field>
          {mismatch && <Alert>As senhas não coincidem.</Alert>}
          {accept.error && <Alert>{accept.error instanceof ApiError && accept.error.status === 410 ? 'Este convite expirou ou já foi usado. Peça um novo.' : accept.error.message}</Alert>}
          <Button type="submit" className="w-full" busy={accept.isPending}>
            Entrar na equipe
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
