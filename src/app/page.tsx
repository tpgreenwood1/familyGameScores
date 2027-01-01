"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Screen } from "@/components/Screen";
import { repository } from "@/data";
import { findGame, games } from "@/games/registry";
import type { Match, Player } from "@/games/types";
import { useIsInstalled } from "@/lib/device";

const MORE = [
  { href: "/players/", label: "Players", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 7-7s7 2 7 7zM17 11a3 3 0 1 0 0-6M18 14c3 0 4 3 4 6" },
  { href: "/history/", label: "History", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2" },
  { href: "/settings/", label: "Settings", icon: "M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6" },
];

export default function Home() {
  const [unfinished, setUnfinished] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [deleting, setDeleting] = useState<Match | null>(null);
  const installed = useIsInstalled();

  useEffect(() => {
    void (async () => {
      const [matches, all] = await Promise.all([
        repository.matches.list(),
        repository.players.list({ includeArchived: true }),
      ]);
      setPlayers(all);
      setUnfinished(matches.filter((m) => !m.finishedAt));
    })();
  }, []);

  const playersIn = (match: Match) =>
    match.playerIds.flatMap((id) => players.find((p) => p.id === id) ?? []);
  const names = (match: Match) => playersIn(match).map((p) => p.name).join(", ");

  async function remove(match: Match) {
    await repository.matches.delete(match.id);
    setUnfinished((all) => all.filter((m) => m.id !== match.id));
    setDeleting(null);
  }

  return (
    <Screen title="Family Scorekeeper">
      {games.map(({ rules, TileArt }) => (
        <Link
          key={rules.id}
          href={`/new/?game=${rules.id}`}
          style={{ "--block": "var(--tile)" } as React.CSSProperties}
          className="block-3d rounded-3xl px-4 pt-3 pb-4 text-center"
        >
          <span className="logo mb-3 block font-display text-7xl leading-none">{rules.name}</span>
          <TileArt />
          <span className="mt-4 block rounded-2xl bg-white p-2.5 font-display text-xl">New game</span>
        </Link>
      ))}

      {unfinished.map((match) => (
        <div key={match.id} className="card flex items-center pr-1">
          <Link href={`/match/?id=${match.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl py-2.5 pr-2 pl-3">
            <span className="flex shrink-0 -space-x-3">
              {playersIn(match).slice(0, 3).map((p) => (
                <Avatar key={p.id} id={p.id} colour={p.colour} className="size-10" />
              ))}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg leading-tight">Resume game</span>
              <span className="block truncate text-sm">{names(match)}</span>
              <span className="block text-sm text-muted">{findGame(match.gameId)?.rules.name}, round {match.rounds.length + 1}</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label={`Delete game with ${names(match)}`}
            onClick={() => setDeleting(match)}
            className="grid size-12 shrink-0 place-items-center rounded-full text-muted hover:text-danger"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </svg>
          </button>
        </div>
      ))}

      <nav className="grid grid-cols-3 gap-2.5" aria-label="More">
        {MORE.map(({ href, label, icon }, i) => (
          <Link
            key={href}
            href={href}
            style={{ "--block": `var(--nav-${i + 1})` } as React.CSSProperties}
            className="block-3d flex h-20 flex-col items-center justify-center gap-0.5 font-display"
          >
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icon} />
            </svg>
            {label}
          </Link>
        ))}
      </nav>

      {!installed && (
        <p className="card mt-auto p-3 text-center text-sm text-muted">
          Keep your scores safe:{" "}
          <Link href="/settings/#install" className="inline-flex min-h-11 items-center font-semibold text-ink underline">
            add this app to your home screen
          </Link>
        </p>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this game?"
          confirmLabel="Delete game"
          cancelLabel="Keep game"
          onConfirm={() => void remove(deleting)}
          onCancel={() => setDeleting(null)}
        >
          The game with {names(deleting)} will be removed for good. Players are kept.
        </ConfirmDialog>
      )}
    </Screen>
  );
}
