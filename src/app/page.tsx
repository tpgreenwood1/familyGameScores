"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Screen } from "@/components/Screen";
import { repository } from "@/data";
import { findGame, games } from "@/games/registry";
import type { Match, Player } from "@/games/types";
import { useIsInstalled } from "@/lib/device";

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

  const names = (match: Match) =>
    match.playerIds.map((id) => players.find((p) => p.id === id)?.name).join(", ");

  async function remove(match: Match) {
    await repository.matches.delete(match.id);
    setUnfinished((all) => all.filter((m) => m.id !== match.id));
    setDeleting(null);
  }

  return (
    <Screen title="Family Scorekeeper" tallBand>
      {unfinished.map((match) => (
        <div key={match.id} className="flex items-center rounded-2xl border-2 border-line bg-surface pr-1">
          <Link href={`/match/?id=${match.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl py-4 pr-2 pl-4">
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-bold">Resume game</span>
              <span className="block truncate">{names(match)}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block">{findGame(match.gameId)?.rules.name}</span>
              <span className="block">Round {match.rounds.length + 1}</span>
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

      {games.map(({ rules, tagline, tileColour, TileArt }) => (
        <Link
          key={rules.id}
          href={`/new/?game=${rules.id}`}
          style={{ backgroundColor: tileColour }}
          className="overflow-hidden rounded-3xl px-5 pt-5 text-navy"
        >
          <span className="block text-5xl font-extrabold tracking-tight">{rules.name}</span>
          <span className="mt-1 mb-4 block max-w-64">{tagline}</span>
          <TileArt />
        </Link>
      ))}

      <nav className="grid grid-cols-3 gap-2" aria-label="More">
        <Link href="/players/" className="btn btn-quiet px-2">Players</Link>
        <Link href="/history/" className="btn btn-quiet px-2">History</Link>
        <Link href="/settings/" className="btn btn-quiet px-2">Settings</Link>
      </nav>

      {!installed && (
        <p className="mt-auto text-center text-muted">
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
