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
        "block rounded-full px-3 py-2 text-sm font-medium transition-all",
        isActive
          ? "bg-[var(--color-accent)] text-white shadow-[0_10px_24px_rgba(14,116,144,0.24)]"
          : "text-[var(--color-soft)] hover:bg-[var(--color-panel-strong)] hover:text-[var(--color-ink)]",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}
