import type { Metadata } from "next";
import "./globals.css";
import { ka } from "@/lib/i18n/ka";

export const metadata: Metadata = {
  title: ka.appName,
  description: `${ka.appFullName} — მარაგის, გაყიდვების და გარანტიის აღრიცხვა`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ka">
      <body className="min-h-screen bg-white text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
