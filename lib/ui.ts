// Shared Tailwind class strings for form controls, kept in one place so
// inputs, buttons and labels stay visually consistent across forms.

export const inputClass =
  "w-full rounded-lg border border-zinc-300 px-4 py-3 text-base text-zinc-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

export const labelClass = "mb-1.5 block text-sm font-medium text-zinc-700";

export const primaryButtonClass =
  "w-full rounded-lg bg-accent px-4 py-3.5 text-base font-medium text-white transition-colors hover:bg-accent-dark disabled:opacity-60";

export const secondaryButtonClass =
  "w-full rounded-lg border border-zinc-300 px-4 py-3.5 text-base font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60";

export const errorTextClass = "text-sm text-red-600";
