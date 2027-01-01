"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Loading, Screen } from "@/components/Screen";
import { repository } from "@/data";
import { findGame } from "@/games/registry";
import type { Match, Player } from "@/games/types";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function History() {
  const [data, setData] = useState<{ matches: Match[]; players: Player[] } | null>(null);

  useEffect(() => {
    void (async () => {
      const [matches, players] = await Promise.all([
        repository.matches.list(),
        repository.players.list({ includeArchived: true }),
      ]);
      const finished = matches.filter((m) => m.finishedAt);
      finished.sort((a, b) => b.finishedAt!.localeCompare(a.finishedAt!));
      setData({ matches: finished, players });
    })();
  }, []);

  return (
    <Screen title="History" back={{ href: "/", label: "Back to home" }}>
      {!data ? (
        <Loading />
      ) : data.matches.length === 0 ? (
        <p className="text-muted">Games appear here once someone has won.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.matches.map((match) => {
            const game = findGame(match.gameId);
            if (!game) return null;
            const { totals } = game.rules.status(match);
            const name = (id: string) => data.players.find((p) => p.id === id)?.name;
            const winners = match.winnerIds ?? [];
            const ranked = [...match.playerIds].sort((a, b) => totals[b]! - totals[a]!);
            return (
              <li key={match.id}>
                <Link
                  href={`/match/?id=${match.id}`}
                  style={{ borderColor: data.players.find((p) => p.id === winners[0])?.colour }}
                  className="block rounded-2xl border-3 bg-surface p-4"
                >
                  <span className="block truncate text-xl font-bold">{winners.map(name).join(", ")} won {game.rules.name}</span>
                  <span className="block">{ranked.map((id) => `${name(id)} ${totals[id]}`).join(", ")}</span>
                  <span className="block text-sm text-muted">{dateFormat.format(new Date(match.finishedAt!))}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Screen>
  );
}
