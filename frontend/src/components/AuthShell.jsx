import Logo from './Logo';

// Two-column layout shared by Login and Register.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
        <Logo light />
        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight !text-white">Know what's due before it's late.</h2>
          <p className="mt-4 text-slate-300">
            Capture tasks, set priorities and deadlines, and watch your completion rate climb.
          </p>
        </div>
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border-[46px] border-brand-600/40" />
        <div aria-hidden className="pointer-events-none absolute -bottom-6 right-40 h-40 w-40 rounded-full border-[22px] border-brand-400/25" />
        <p className="relative z-10 text-sm text-slate-400">Your tasks are private and only visible to you.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md page-enter">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
        </div>
      </main>
    </div>
  );
}
