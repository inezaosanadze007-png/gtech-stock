import { Sidebar } from "@/components/sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { LogoutIcon } from "@/components/icons";
import { ka } from "@/lib/i18n/ka";
import { logout } from "@/app/actions/auth";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-4 md:hidden">
          <span className="text-base font-semibold text-zinc-900">
            {ka.appName}
          </span>
          <div className="flex items-center gap-3">
            <form action={logout}>
              <button
                type="submit"
                aria-label={ka.auth.logout}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 active:bg-zinc-100"
              >
                <LogoutIcon className="h-5 w-5" />
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 pb-20 md:pb-0">{children}</main>

        <BottomNav />
      </div>
    </div>
  );
}
