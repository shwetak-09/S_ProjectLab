"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = isActivePath(pathname, href);

  return (
    <Link
      href={href}
      className={[
        "block rounded-xl border px-3 py-3 text-sm font-medium transition-all",
        isActive
          ? "border-[var(--color-line)] bg-[var(--color-selected)] text-[var(--color-primary-900)] shadow-[var(--shadow-panel)]"
          : "border-transparent text-[var(--color-soft)] hover:border-[var(--color-line)] hover:bg-[var(--color-panel-muted)] hover:text-[var(--color-heading)]",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}
