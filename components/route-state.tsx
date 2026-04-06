import Link from "next/link";

type StatePanelProps = {
  title: string;
  body: string;
  href: string;
  cta: string;
};

export function HydrationPanel() {
  return (
    <div className="section-card flex min-h-[340px] items-center justify-center px-6 py-12 text-center">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-[0.35em] text-slate">Preparing studio</p>
        <h2 className="display-font text-4xl font-semibold text-night">Restoring your setup</h2>
        <p className="max-w-md text-sm leading-7 text-slate">
          Pulling your last saved workspace back into the live canvas so you can keep editing from
          where you left it.
        </p>
      </div>
    </div>
  );
}

export function StatePanel({ title, body, href, cta }: StatePanelProps) {
  return (
    <div className="section-card flex min-h-[340px] items-center justify-center px-6 py-12 text-center">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-[0.35em] text-slate">Recovery state</p>
        <h2 className="display-font text-4xl font-semibold text-night">{title}</h2>
        <p className="max-w-md text-sm leading-7 text-slate">{body}</p>
        <Link href={href} className="ink-button">
          {cta}
        </Link>
      </div>
    </div>
  );
}
