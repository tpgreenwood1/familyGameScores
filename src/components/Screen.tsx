import Link from "next/link";

/** Page frame: a back link, a title and a single phone-width column. */
export function Screen({
  title,
  back,
  aside,
  children,
}: {
  title: string;
  back?: { href: string; label: string };
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col pt-[env(safe-area-inset-top)] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
      <header className="mb-2 flex min-h-14 items-center gap-1">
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
        <h1 className="min-w-0 flex-1 truncate font-display text-2xl">{title}</h1>
        {aside}
      </header>
      <main className="flex flex-1 flex-col gap-4">{children}</main>
    </div>
  );
}

export function Loading() {
  return <p className="p-6 text-center text-muted">Loading…</p>;
}
