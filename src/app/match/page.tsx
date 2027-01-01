"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { MatchView } from "@/components/MatchView";
import { RoundScreen } from "@/components/RoundScreen";
import { Loading, Screen } from "@/components/Screen";
import { editRound, saveRound, setDraft } from "@/games/match";
import { findGame } from "@/games/registry";
import { useWakeLock } from "@/lib/device";
import { useMatch } from "@/lib/useMatch";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MatchPage />
    </Suspense>
  );
}

// /match/?id=… is the scoreboard; adding &round=2 opens that round for typing.
function MatchPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { state, update, saveError } = useMatch(params.get("id"));
  const ready = state.status === "ready";
  useWakeLock(ready && !state.match.finishedAt);

  if (state.status === "loading") return <Loading />;
  const game = ready ? findGame(state.match.gameId) : undefined;
  if (!ready || !game) {
    return (
      <Screen title="Game not found" back={{ href: "/", label: "Back to home" }}>
        This game isn’t saved on this phone. It may have been deleted.
      </Screen>
    );
  }

  const { match, players } = state;
  const scoreboard = `/match/?id=${match.id}`;
  const index = Number(params.get("round") ?? 0) - 1;
  const isNewRound = index === match.rounds.length && !match.finishedAt;
  const now = () => new Date().toISOString();

  return (
    <>
      {saveError && (
        <p role="alert" className="bg-danger p-3 text-center font-semibold text-on-danger">
          Couldn’t save to this phone. Free up some space, then change a score to try again.
        </p>
      )}
      {isNewRound || match.rounds[index] ? (
        <RoundScreen
          key={index}
          game={game}
          match={match}
          players={players}
          index={index}
          back={scoreboard}
          initialPlayerId={players.find((p) => p.id === params.get("player"))?.id}
          onDraft={isNewRound ? (entries) => update((m) => setDraft(m, entries)) : undefined}
          onSave={(entries) => {
            update((m) =>
              isNewRound
                ? saveRound(setDraft(m, entries), game.rules, now())
                : editRound(m, index, entries, game.rules, now()),
            );
            router.replace(scoreboard);
          }}
        />
      ) : (
        <MatchView game={game} match={match} players={players} update={update} />
      )}
    </>
  );
}
