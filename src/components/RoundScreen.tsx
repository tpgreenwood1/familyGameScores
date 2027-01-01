"use client";
import { useState } from "react";
import { roundProblems } from "@/games/match";
import type { GameDefinition } from "@/games/registry";
import type { Match, Player } from "@/games/types";
import { Screen } from "./Screen";

type Entries = Record<string, unknown>;

export function RoundScreen({
  game,
  match,
  players,
  index,
  back,
  initialPlayerId,
  onDraft,
  onSave,
}: {
  game: GameDefinition;
  match: Match;
  players: Player[];
  index: number;
  back: string;
  initialPlayerId?: string;
  /** Given for a new round, to keep each score as it's typed. Past rounds change only on save. */
  onDraft?: (entries: Entries) => void;
  onSave: (entries: Entries) => void;
}) {
  const [entries, setEntries] = useState<Entries>(match.rounds[index]?.entries ?? match.draft ?? {});
  const [problems, setProblems] = useState<string[]>([]);

  return (
    <Screen
      title={onDraft ? `Round ${index + 1}` : `Edit round ${index + 1}`}
      back={{ href: back, label: "Back to scoreboard" }}
    >
      <game.RoundEntry
        players={players}
        entries={entries}
        initialPlayerId={initialPlayerId}
        saveLabel={onDraft ? "Save round" : "Save changes"}
        onChange={(next) => {
          setEntries(next);
          setProblems([]);
          onDraft?.(next);
        }}
        onSave={() => {
          const found = roundProblems(match, entries, game.rules);
          if (found.length) setProblems(found);
          else onSave(entries);
        }}
      />
      {problems.length > 0 && <p role="alert" className="card mt-3 p-3 text-center text-danger">{problems.join(" ")}</p>}
    </Screen>
  );
}
