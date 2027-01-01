import Link from "next/link";

/** Page frame: a colour band with a back link and title, and a single phone-width column. */
export function Screen({
  title,
  back,
  aside,
  tallBand = false,
  children,
}: {
  title: string;
  back?: { href: string; label: string };
  aside?: React.ReactNode;
  /** Runs the band on behind the first card. Only for screens that start with one. */
  tallBand?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate">
      <div
        className={`absolute inset-x-0 top-0 -z-10 bg-band ${
          tallBand ? "h-[calc(env(safe-area-inset-top)+7.5rem)]" : "h-[calc(env(safe-area-inset-top)+3.5rem)]"
        }`}
      />
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col pt-[env(safe-area-inset-top)] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
        <header className={`flex min-h-14 items-center gap-1 text-white ${tallBand ? "mb-2" : "mb-3"}`}>
          {back && (
            <Link
              href={back.href}
              aria-label={back.label}
              className="-ml-3 grid size-12 shrink-0 place-items-center rounded-full hover:bg-white/20"
            >
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </Link>
          )}
          <h1 className="min-w-0 flex-1 truncate text-2xl font-bold">{title}</h1>
          {aside}
        </header>
        <main className="flex flex-1 flex-col gap-4">{children}</main>
      </div>
    </div>
  );
}

export function Loading() {
  return <p className="p-6 text-center text-muted">Loading…</p>;
}
