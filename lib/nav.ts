import { ka } from "@/lib/i18n/ka";

export type NavItem = {
  href: string;
  label: string;
  icon: string;
};

// Full set of main actions, shown as big buttons on the home screen and
// listed in full in the desktop sidebar.
export const mainNavItems: NavItem[] = [
  { href: "/lookup", label: ka.nav.lookup, icon: "search" },
  { href: "/stock-in", label: ka.nav.stockIn, icon: "inbox" },
  { href: "/sale", label: ka.nav.sale, icon: "cart" },
  { href: "/stock", label: ka.nav.stock, icon: "box" },
  { href: "/products", label: ka.nav.products, icon: "tag" },
  { href: "/suppliers", label: ka.nav.suppliers, icon: "truck" },
  { href: "/stores", label: ka.nav.stores, icon: "store" },
  { href: "/converter", label: ka.nav.converter, icon: "exchange" },
  { href: "/reports", label: ka.nav.reports, icon: "chart" },
  { href: "/settings", label: ka.nav.settings, icon: "settings" },
];

// Smaller subset for the mobile bottom nav, covering the most frequent
// daily actions plus a way back home. The full list is always one tap
// away via the home screen grid or the desktop sidebar.
export const bottomNavItems: NavItem[] = [
  { href: "/", label: ka.nav.home, icon: "home" },
  { href: "/lookup", label: ka.nav.lookup, icon: "search" },
  { href: "/sale", label: ka.nav.sale, icon: "cart" },
  { href: "/stock", label: ka.nav.stock, icon: "box" },
  { href: "/settings", label: ka.nav.settings, icon: "settings" },
];
