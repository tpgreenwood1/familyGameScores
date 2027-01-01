"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AddPlayer } from "@/components/AddPlayer";
import { Loading, Screen } from "@/components/Screen";
import { repository } from "@/data";
import { createMatch } from "@/games/match";
import { findGame } from "@/games/registry";
import type { Player } from "@/games/types";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <ChoosePlayers />
    </Suspense>
  );
}

function ChoosePlayers() {
  const router = useRouter();
  const game = findGame(useSearchParams().get("game"));
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    void (async () => {
      const [saved, matches] = await Promise.all([repository.players.list(), repository.matches.list()]);
      const lastLineUp = matches[0]?.playerIds ?? [];
      setPlayers(saved);
      setChosen(lastLineUp.filter((id) => saved.some((p) => p.id === id)));
    })();
  }, []);

  const back = { href: "/", label: "Back to home" };
  if (!game) return <Screen title="Game not found" back={back}>Go back and pick a game.</Screen>;
  if (!players) return <Screen title="Who’s playing?" back={back}><Loading /></Screen>;

  const { id: gameId, minPlayers, maxPlayers = Infinity } = game.rules;
  const ready = chosen.length >= minPlayers && chosen.length <= maxPlayers;

  async function start() {
    setStarting(true);
    const match = createMatch(gameId, chosen, crypto.randomUUID(), new Date().toISOString());
    await repository.matches.save(match);
    router.replace(`/match/?id=${match.id}`);
  }

  return (
    <Screen title="Who’s playing?" back={back}>
      <p className="text-muted">
        {players.length
          ? "Tap names in the order you’re sitting. Number 1 deals first."
          : "Add everyone who’s playing. They’ll be saved for next time."}
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {players.map((p) => {
          const seat = chosen.indexOf(p.id) + 1;
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={seat > 0}
                onClick={() => setChosen(seat ? chosen.filter((id) => id !== p.id) : [...chosen, p.id])}
                style={seat ? { backgroundColor: p.colour, borderColor: p.colour } : { borderColor: p.colour }}
                className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border-4 px-3 text-left text-lg font-semibold ${
                  seat ? "text-navy" : "bg-surface"
                }`}
              >
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {seat > 0 && (
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy text-base text-white">
                    <span className="sr-only">seat </span>{seat}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <AddPlayer
        players={players}
        onAdded={(player) => {
          setPlayers((all) => [...(all ?? []), player]);
          setChosen((ids) => [...ids, player.id]);
        }}
      />
      <div className="sticky bottom-0 z-10 mt-auto bg-page pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button type="button" className="btn btn-primary w-full" disabled={!ready || starting} onClick={start}>
          {ready ? `Start with ${chosen.length} players` : `Choose at least ${minPlayers} players`}
        </button>
      </div>
    </Screen>
  );
}
