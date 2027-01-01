"use client";
import { useState } from "react";
import { repository } from "@/data";
import type { Player } from "@/games/types";
import { nextColour } from "@/lib/colours";
import { MAX_NAME_LENGTH, nameProblem } from "@/lib/players";

export function AddPlayer({ players, onAdded }: { players: Player[]; onAdded: (player: Player) => void }) {
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const found = nameProblem(name, players);
    setProblem(found);
    if (found) return;
    const player: Player = {
      id: crypto.randomUUID(),
      name: name.trim(),
      colour: nextColour(players),
      createdAt: new Date().toISOString(),
    };
    setName("");
    await repository.players.save(player);
    onAdded(player);
  }

  return (
    <form onSubmit={add} className="card p-4">
      <label htmlFor="new-player" className="mb-1 block font-semibold">New player</label>
      <div className="flex gap-2">
        <input
          id="new-player"
          name="player-name"
          className="field"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          placeholder="Name…"
          aria-describedby="new-player-problem"
          aria-invalid={problem !== null}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className="btn btn-quiet">Add</button>
      </div>
      <p id="new-player-problem" aria-live="polite" className="text-danger not-empty:mt-1">{problem}</p>
    </form>
  );
}
