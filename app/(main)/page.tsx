import Link from "next/link";
import { mainNavItems } from "@/lib/nav";
import { navIcons } from "@/components/icons";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mainNavItems.map((item) => {
          const Icon = navIcons[item.icon];

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-sm transition-colors active:bg-zinc-50"
            >
              <Icon className="h-8 w-8 text-accent" />
              <span className="text-sm font-medium leading-tight text-zinc-800">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
