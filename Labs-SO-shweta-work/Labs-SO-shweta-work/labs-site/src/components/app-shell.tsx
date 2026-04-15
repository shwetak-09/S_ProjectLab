import { NavLink } from "@/components/nav-link";

const primaryNav = [
  { href: "/", label: "Overview" },
  { href: "/widgets", label: "Widget Library" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-transparent text-[var(--color-ink)]">
      <div className="mx-auto max-w-[1280px] px-4 py-5 sm:px-6 lg:px-8">
        <header className="border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[var(--shadow-panel)]">
          <div className="flex flex-col gap-5 px-5 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                SmartOrg Labs
              </div>
              <div className="mt-3 font-serif text-[2.25rem] font-bold leading-none tracking-[-0.03em] text-[var(--color-accent)]">
                SmartOrg
              </div>
              <div className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--color-heading)]">
                Labs
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--color-soft)]">
                Theme-aligned documentation workspace for widget schema capture and reference.
              </p>
            </div>

            <div className="min-w-0 lg:w-[420px]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Workspace
              </div>
              <nav className="mt-3 flex flex-wrap gap-2">
                {primaryNav.map((item) => (
                  <NavLink key={item.href} href={item.href}>
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        </header>

        <main className="min-h-screen py-6">{children}</main>
      </div>
    </div>
  );
}
