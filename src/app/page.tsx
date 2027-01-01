"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Screen } from "@/components/Screen";
import { repository } from "@/data";
import { findGame, games } from "@/games/registry";
import type { Match, Player } from "@/games/types";
import { useIsInstalled } from "@/lib/device";

export default function Home() {
  const [unfinished, setUnfinished] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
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

  return (
    <Screen title="Family Scorekeeper">
      {unfinished.map((match) => (
        <Link
          key={match.id}
          href={`/match/?id=${match.id}`}
          className="flex items-center gap-3 rounded-2xl bg-action p-4 text-on-action"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-bold">Resume game</span>
            <span className="block truncate">{names(match)}</span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block">{findGame(match.gameId)?.rules.name}</span>
            <span className="block">Round {match.rounds.length + 1}</span>
          </span>
        </Link>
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
    </Screen>
  );
}
