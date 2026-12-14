// Opens kursi.ge in a new tab so the rate can be checked before typing it
// in. See CLAUDE.md "Currency" — no auto-fetch from kursi.ge, just a link.

export function KursiLinkButton() {
  return (
    <a
      href="https://kursi.ge"
      target="_blank"
      rel="noopener noreferrer"
      className="shrink-0 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700 active:bg-zinc-50"
    >
      kursi.ge
    </a>
  );
}
