import Link from "next/link";
import type { GameDefinition } from "@/games/registry";
import type { Match, Player } from "@/games/types";

/** Every saved round. Tapping a score opens that round at that player. */
export function RoundTable({
  game,
  match,
  players,
  totals,
}: {
  game: GameDefinition;
  match: Match;
  players: Player[];
  totals: Record<string, number>;
}) {
  return (
    <section className="card p-3">
      <h2 className="font-display text-lg">Round by round</h2>
      <p className="mb-2 text-muted">Tap a score to change it.</p>
      <div className="isolate -mx-3 -mb-3 overflow-x-auto rounded-b-[1.25rem]">
        <table className="w-full text-center">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-surface px-3 text-sm font-medium text-muted">
                <span className="sr-only">Round</span>
              </th>
              {players.map((p) => (
                <th key={p.id} scope="col" className="min-w-16 border-b-4 px-1 py-2" style={{ borderColor: p.colour }}>
                  <span className="mx-auto block max-w-20 truncate text-sm font-semibold">{p.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {match.rounds.map((round, i) => (
              <tr key={i}>
                <th scope="row" className="sticky left-0 z-10 bg-surface px-3 font-medium text-muted">{i + 1}</th>
                {players.map((p) => {
                  const entry = round.entries[p.id];
                  if (!entry) return <td key={p.id} />;
                  const { text, label, special } = game.describeEntry(entry);
                  return (
                    <td key={p.id} className="border-t border-line p-0">
                      <Link
                        href={`/match/?id=${match.id}&round=${i + 1}&player=${p.id}`}
                        aria-label={`Round ${i + 1}, ${p.name}: ${label}. Change`}
                        className="grid min-h-12 place-items-center text-lg -outline-offset-2 hover:bg-line"
                      >
                        <span className={special ? "rounded-md bg-flip px-2 font-bold text-navy" : ""}>{text}</span>
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold">
              <th scope="row" className="sticky left-0 z-10 border-t-2 border-line bg-surface px-3 py-2 text-sm">Total</th>
              {players.map((p) => (
                <td key={p.id} className="border-t-2 border-line py-2 text-lg">{totals[p.id]}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
