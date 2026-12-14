"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavItems } from "@/lib/nav";
import { navIcons, HomeIcon, LogoutIcon } from "@/components/icons";
import { ka } from "@/lib/i18n/ka";
import { logout } from "@/app/actions/auth";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-white md:flex">
      <div className="flex h-16 flex-col justify-center px-6">
        <span className="text-lg font-semibold text-zinc-900">{ka.appName}</span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        <Link
          href="/"
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
            pathname === "/"
              ? "bg-accent/10 text-accent"
              : "text-zinc-700 hover:bg-zinc-100"
          }`}
        >
          <HomeIcon className="h-5 w-5" />
          {ka.nav.home}
        </Link>

        {mainNavItems.map((item) => {
          const Icon = navIcons[item.icon];
          const active = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                active ? "bg-accent/10 text-accent" : "text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <form action={logout} className="border-t border-zinc-200 p-3">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
        >
          <LogoutIcon className="h-5 w-5" />
          {ka.auth.logout}
        </button>
      </form>
    </aside>
  );
}
