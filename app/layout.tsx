import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ka } from "@/lib/i18n/ka";

export const metadata: Metadata = {
  title: ka.appName,
  description: `${ka.appFullName} — მარაგის, გაყიდვების და გარანტიის აღრიცხვა`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: ka.appName,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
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
