import Link from "next/link";

type PageFrameProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

export function PageFrame({ eyebrow, title, subtitle, actions, children }: PageFrameProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
      <header className="editorial-panel relative mb-8 overflow-hidden px-5 py-5 sm:px-7 sm:py-6">
        <div className="absolute inset-0 bg-editorial-glow" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,rgba(19,33,44,0),rgba(19,33,44,0.08),rgba(19,33,44,0))]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="focus-ring inline-flex items-center gap-3 rounded-full border border-night/10 bg-pearl/85 px-4 py-2 text-sm font-medium text-night transition hover:border-ember/30 hover:text-emberDark"
              >
                <span className="display-font text-lg font-semibold">Monis</span>
                <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                <span>Move-In Studio</span>
              </Link>
              <span className="soft-pill">{eyebrow}</span>
            </div>

            <div className="max-w-3xl space-y-3">
              <h1 className="display-font text-4xl font-semibold leading-[0.92] text-night sm:text-5xl lg:text-[3.6rem]">
                {title}
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-slate sm:text-base">{subtitle}</p>
            </div>

            <div className="hairline max-w-2xl" />
            <p className="max-w-2xl text-xs uppercase tracking-[0.26em] text-slate/90">
              Real Monis assets. Quick autofills. Same-canvas editing. Live estimate.
            </p>
          </div>
          {actions ? <div className="flex flex-wrap gap-3 lg:justify-end">{actions}</div> : null}
        </div>
      </header>
      {children}
    </main>
  );
}
