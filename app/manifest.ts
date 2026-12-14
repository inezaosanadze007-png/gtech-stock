import type { MetadataRoute } from "next";
import { ka } from "@/lib/i18n/ka";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: ka.appName,
    short_name: ka.appName,
    description: `${ka.appFullName} — მარაგის, გაყიდვების და გარანტიის აღრიცხვა`,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
