"use client";
import { useEffect, useState } from "react";
import { AddPlayer } from "@/components/AddPlayer";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Loading, Screen } from "@/components/Screen";
import { repository } from "@/data";
import type { Player } from "@/games/types";
import { COLOURS } from "@/lib/colours";
import { MAX_NAME_LENGTH, nameProblem } from "@/lib/players";

export default function Players() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const refresh = async () => setPlayers(await repository.players.list());
  useEffect(() => void refresh(), []);

  async function done() {
    await refresh();
    setEditingId(null);
  }

  return (
    <Screen title="Players" back={{ href: "/", label: "Back to home" }}>
      {!players ? (
        <Loading />
      ) : (
        <>
          <AddPlayer players={players} onAdded={() => void refresh()} />
          {players.length === 0 && <p className="text-muted">Players you add are saved for every game.</p>}
          <ul className="flex flex-col gap-3">
            {players.map((p) => (
              <li key={p.id} className="rounded-2xl border-2 border-line bg-surface p-3">
                {editingId === p.id ? (
                  <EditPlayer player={p} others={players.filter((o) => o.id !== p.id)} onDone={done} />
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="size-10 shrink-0 rounded-full" style={{ backgroundColor: p.colour }} />
                    <span className="min-w-0 flex-1 truncate text-lg font-semibold">{p.name}</span>
                    <button type="button" className="btn btn-quiet" aria-label={`Edit ${p.name}`} onClick={() => setEditingId(p.id)}>
                      Edit
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Screen>
  );
}

function EditPlayer({ player, others, onDone }: { player: Player; others: Player[]; onDone: () => Promise<void> }) {
  const [name, setName] = useState(player.name);
  const [colour, setColour] = useState(player.colour);
  const [problem, setProblem] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const found = nameProblem(name, others);
    setProblem(found);
    if (found) return;
    await repository.players.save({ ...player, name: name.trim(), colour });
    await onDone();
  }

  async function remove() {
    await repository.players.archive(player.id);
    await onDone();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <div>
        <label htmlFor="edit-name" className="mb-1 block font-semibold">Name</label>
        <input
          id="edit-name"
          name="player-name"
          className="field"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          autoCapitalize="words"
          aria-describedby="edit-problem"
          aria-invalid={problem !== null}
          onChange={(event) => setName(event.target.value)}
        />
        <p id="edit-problem" aria-live="polite" className="text-danger not-empty:mt-1">{problem}</p>
      </div>
      <fieldset>
        <legend className="mb-1 font-semibold">Colour</legend>
        <div className="grid grid-cols-5 justify-items-center gap-2">
          {COLOURS.map((c) => (
            <label key={c.value} className="cursor-pointer">
              <input
                type="radio"
                name="colour"
                className="peer sr-only"
                checked={colour === c.value}
                onChange={() => setColour(c.value)}
              />
              <span className="sr-only">{c.name}</span>
              <span
                style={{ backgroundColor: c.value }}
                className="block size-12 rounded-full border-4 border-transparent peer-checked:border-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2">
        <button type="button" className="btn btn-quiet text-danger" onClick={() => setRemoving(true)}>Remove</button>
        <button type="submit" className="btn flex-1 bg-action text-on-action">Save player</button>
      </div>
      {removing && (
        <ConfirmDialog
          title={`Remove ${player.name}?`}
          confirmLabel="Remove player"
          onConfirm={remove}
          onCancel={() => setRemoving(false)}
        >
          Their name stays on games already played.
        </ConfirmDialog>
      )}
    </form>
  );
}
