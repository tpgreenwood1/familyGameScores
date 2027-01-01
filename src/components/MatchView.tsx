"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { repository } from "@/data";
import { createMatch, dealerId, undoRound } from "@/games/match";
import type { GameDefinition } from "@/games/registry";
import type { Match, Player } from "@/games/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { RoundTable } from "./RoundTable";
import { Screen } from "./Screen";

type Props = {
  game: GameDefinition;
  match: Match;
  players: Player[];
  update: (change: (match: Match) => Match) => void;
};

/** The scoreboard, or the winner once there is one. */
export function MatchView({ game, match, players, update }: Props) {
  const router = useRouter();
  const [asking, setAsking] = useState<"undo" | "delete" | null>(null);
  const { totals, ...status } = game.rules.status(match);
  const winner = status.finished ? players.find((p) => p.id === match.winnerIds?.[0]) : undefined;
  const round = match.rounds.length + 1;

  function undo() {
    setAsking(null);
    update((m) => undoRound(m, game.rules, new Date().toISOString()));
  }

  async function remove() {
    await repository.matches.delete(match.id);
    router.replace("/");
  }

  return (
    <Screen
      title={winner ? game.rules.name : `Round ${round}`}
      back={{ href: "/", label: "Back to home" }}
      tallBand
      aside={
        match.rounds.length > 0 && (
          <button
            type="button"
            className="btn btn-quiet"
            aria-label={`Undo round ${match.rounds.length}`}
            onClick={() => (match.draft ? setAsking("undo") : undo())}
          >
            Undo
          </button>
        )
      }
    >
      {winner ? (
        <Standings winner={winner} players={players} totals={totals} match={match} />
      ) : (
        <Race game={game} match={match} players={players} totals={totals} />
      )}

      {match.rounds.length > 0 && (
        <RoundTable game={game} match={match} players={players} totals={totals} />
      )}

      <button type="button" className="min-h-11 self-center px-4 text-danger underline" onClick={() => setAsking("delete")}>
        Delete game
      </button>

      {!winner && (
        <div className="sticky bottom-0 z-10 mt-auto bg-page pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Link href={`/match/?id=${match.id}&round=${round}`} className="btn btn-primary w-full">
            {match.draft ? `Finish round ${round}` : `Score round ${round}`}
          </Link>
        </div>
      )}

      {asking === "undo" && (
        <ConfirmDialog title={`Undo round ${round - 1}?`} confirmLabel="Undo round" onConfirm={undo} onCancel={() => setAsking(null)}>
          The scores you’ve started typing for round {round} will be lost.
        </ConfirmDialog>
      )}
      {asking === "delete" && (
        <ConfirmDialog title="Delete this game?" confirmLabel="Delete game" cancelLabel="Keep game" onConfirm={remove} onCancel={() => setAsking(null)}>
          Its scores will be removed for good. Players are kept.
        </ConfirmDialog>
      )}
    </Screen>
  );
}

function Race({ game, match, players, totals }: Omit<Props, "update"> & { totals: Record<string, number> }) {
  const best = Math.max(...Object.values(totals));
  const leaders = players.filter((p) => best > 0 && totals[p.id] === best);
  const dealer = dealerId(match);

  return (
    <>
      {best >= game.target && (
        <p role="status" className="rounded-2xl bg-action p-4 text-center text-lg font-semibold text-on-action">
          It’s a tie at {best}! Everyone plays another round.
        </p>
      )}
      <ul className="flex flex-col gap-2" aria-label="Scores">
        {players.map((p) => {
          const total = totals[p.id] ?? 0;
          const leading = leaders.includes(p);
          const notes = [
            leading && (leaders.length > 1 ? "Joint lead" : "Leading"),
            p.id === dealer && "Deals this round",
          ].filter(Boolean);
          return (
            <li
              key={p.id}
              style={{ "--player": p.colour } as React.CSSProperties}
              className={`relative isolate flex min-h-19 items-center gap-3 overflow-hidden rounded-2xl border-2 px-4 ${
                leading ? "race-leading" : "border-line bg-surface"
              }`}
            >
              <span
                className="race-fill absolute inset-0 -z-10"
                style={{ transform: `scaleX(${Math.min(total / game.target, 1)})` }}
              />
              <span
                aria-hidden="true"
                style={leading ? undefined : { backgroundColor: p.colour }}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-xl font-extrabold text-navy"
              >
                {leading ? <Crown className="size-7" /> : [...p.name][0]?.toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-xl ${leading ? "font-extrabold" : "font-semibold"}`}>{p.name}</span>
                {notes.length > 0 && <span className="block text-sm">{notes.join(", ")}</span>}
              </span>
              <span className="text-right">
                <span className="block text-4xl leading-none font-extrabold">{total}</span>
                <span className="block text-sm">{total < game.target ? `${game.target - total} to go` : `Past ${game.target}`}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Standings({ winner, players, totals, match }: { winner: Player; players: Player[]; totals: Record<string, number>; match: Match }) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const ranked = [...players].sort((a, b) => totals[b.id]! - totals[a.id]!);
  const place = (p: Player) => ranked.findIndex((other) => totals[other.id] === totals[p.id]) + 1;

  async function rematch() {
    setStarting(true);
    const next = createMatch(match.gameId, match.playerIds, crypto.randomUUID(), new Date().toISOString());
    await repository.matches.save(next);
    router.replace(`/match/?id=${next.id}`);
  }

  return (
    <>
      <section style={{ backgroundColor: winner.colour }} className="rounded-3xl p-6 text-center text-navy">
        <Crown className="mx-auto size-14" />
        <h2 className="mt-1 text-4xl font-extrabold break-words">{winner.name} wins!</h2>
        <p className="mt-1 text-xl">
          {totals[winner.id]} points in {match.rounds.length} {match.rounds.length === 1 ? "round" : "rounds"}
        </p>
      </section>
      <ol className="flex flex-col gap-2" aria-label="Final standings">
        {ranked.map((p) => (
          <li key={p.id} className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-line bg-surface px-4 text-lg">
            <span className="w-5 font-bold">{place(p)}</span>
            <span className="size-5 shrink-0 rounded-full" style={{ backgroundColor: p.colour }} />
            <span className="min-w-0 flex-1 truncate">{p.name}</span>
            <span className="text-xl font-bold">{totals[p.id]}</span>
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/" className="btn btn-quiet min-h-15">Home</Link>
        <button type="button" className="btn btn-primary" disabled={starting} onClick={rematch}>Rematch</button>
      </div>
    </>
  );
}

function Crown({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M2.5 7.5l5 4L12 4l4.5 7.5 5-4L19.5 18h-15zM4.5 19.5h15V21h-15z" />
    </svg>
  );
}
