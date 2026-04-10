import Link from "next/link";

import { NavLink } from "@/components/nav-link";

const primaryNav = [
  { href: "/", label: "Overview" },
  { href: "/json-layers/data-structure", label: "JSON Layers" },
  { href: "/widgets", label: "Widget Library" },
  { href: "/keys", label: "Key Reference" },
  { href: "/deliverables", label: "Deliverables" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-page)] text-[var(--color-ink)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1500px] gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-80 shrink-0 overflow-hidden rounded-[28px] border border-[var(--color-line)] bg-[var(--color-panel)] shadow-[0_24px_80px_rgba(15,23,42,0.08)] lg:flex lg:flex-col">
          <div className="border-b border-[var(--color-line)] p-6">
            <Link href="/" className="block">
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]">
                SmartOrg
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                Labs Schema Docs
              </div>
            </Link>
            <p className="mt-3 text-sm leading-6 text-[var(--color-soft)]">
              JSON-driven documentation for widgets, keys, defaults, constraints,
              and template structure.
            </p>
          </div>

          <nav className="space-y-1 p-4">
            <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-muted)]">
              Reference
            </div>
            {primaryNav.map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto p-4">
            <div className="rounded-[22px] border border-[var(--color-line)] bg-[var(--color-panel-strong)] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-muted)]">
                Source Of Truth
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--color-soft)]">
                The site renders from documentation JSON in{" "}
                <span className="font-mono text-[var(--color-ink)]">relavent-data</span>.
              </p>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-panel)] p-4 shadow-[0_18px_60px_rgba(15,23,42,0.05)] lg:hidden">
            <Link href="/" className="block">
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]">
                SmartOrg
              </div>
              <div className="mt-1 text-xl font-semibold tracking-[-0.03em]">
                Labs Schema Docs
              </div>
            </Link>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {primaryNav.map((item) => (
                <NavLink key={item.href} href={item.href}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
