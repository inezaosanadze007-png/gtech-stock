import { ka } from "@/lib/i18n/ka";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      <h1 className="mb-2 text-xl font-semibold text-zinc-900">{title}</h1>
      <p className="text-sm text-zinc-500">{ka.common.comingSoon}</p>
    </div>
  );
}
