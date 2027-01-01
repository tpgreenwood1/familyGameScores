"use client";
import { useState } from "react";
import type { RoundEntryProps } from "../registry";
import type { Player } from "../types";
import { CardPicker } from "./CardPicker";
import { FLIP7_BONUS, flip7Rules, MAX_POINTS, type Flip7Entry } from "./rules";

const BUST: Flip7Entry = { points: 0, flip7: false, bust: true };

export function RoundEntry({
  players,
  entries,
  initialPlayerId,
  onChange,
  onSave,
  saveLabel,
}: RoundEntryProps<Flip7Entry>) {
  const [activeId, setActiveId] = useState(
    () => initialPlayerId ?? (players.find((p) => !entries[p.id]) ?? players[0]!).id,
  );
  // True until something is typed, so the first digit replaces an existing score.
  const [fresh, setFresh] = useState(true);
  // Flip 7 tapped before the number: remembered here until there is a score to add it to.
  const [flipFirst, setFlipFirst] = useState(false);
  const [usingCards, setUsingCards] = useState(false);
  const [message, setMessage] = useState("");

  const active = players.find((p) => p.id === activeId)!;
  const entry = entries[activeId];
  const flip7 = entry?.flip7 ?? flipFirst;
  const flipOwner = players.find((p) => p.id !== activeId && entries[p.id]?.flip7);
  const next = nextWithoutScore(entries);
  const complete = players.every((p) => entries[p.id]);

  /** The next player round the table, after the active one, who has no score yet. */
  function nextWithoutScore(current: Record<string, Flip7Entry>): Player | undefined {
    const from = players.findIndex((p) => p.id === activeId);
    const others = [...players.slice(from + 1), ...players.slice(0, from)];
    return others.find((p) => !current[p.id]);
  }

  function select(id: string) {
    setActiveId(id);
    setFresh(true);
    setFlipFirst(false);
    setMessage("");
  }

  function put(value: Flip7Entry | undefined) {
    const { [activeId]: _previous, ...others } = entries;
    const updated = value ? { ...others, [activeId]: value } : others;
    onChange(updated);
    setFresh(false);
    setFlipFirst(false);
    setMessage("");
    return updated;
  }

  function typeDigit(digit: number) {
    const points = (fresh || !entry ? 0 : entry.points) * 10 + digit;
    if (points > MAX_POINTS) {
      setMessage(`The most the cards can score is ${MAX_POINTS}.`);
      return;
    }
    put({ points, flip7, bust: false });
  }

  function backspace() {
    if (!entry) return;
    const wasOneDigit = entry.bust || entry.points < 10;
    put(wasOneDigit ? undefined : { ...entry, points: Math.floor(entry.points / 10) });
  }

  function toggleBust() {
    if (entry?.bust) {
      put(undefined);
      return;
    }
    const following = nextWithoutScore(put(BUST));
    if (following) select(following.id);
  }

  function toggleFlip7() {
    if (entry && !entry.bust) {
      onChange({ ...entries, [activeId]: { ...entry, flip7: !entry.flip7 } });
      return;
    }
    if (entry) put(undefined);
    setFlipFirst(!flip7);
    setMessage(flip7 ? "" : "Now enter the card total.");
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1" aria-label="Players">
        {players.map((p) => {
          const theirs = entries[p.id];
          return (
            <li key={p.id} className="w-20 shrink-0 grow">
              <button
                type="button"
                aria-pressed={p.id === activeId}
                onClick={() => select(p.id)}
                style={{ backgroundColor: p.colour }}
                className={`flex min-h-14 w-full flex-col items-center justify-center rounded-xl px-2 text-navy ${
                  p.id === activeId ? "ring-4 ring-ink ring-inset" : ""
                }`}
              >
                <span className="w-full truncate text-center text-sm font-medium">{p.name}</span>
                <span className="text-lg leading-tight font-bold">
                  {theirs ? (theirs.bust ? "Bust" : flip7Rules.scoreEntry(theirs)) : <span aria-label="no score yet">–</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-1 flex-col items-center justify-center" aria-live="polite">
        <h2 className="max-w-full truncate text-lg font-semibold">{active.name}</h2>
        <p data-testid="entry-score" className="text-6xl leading-none font-extrabold">
          {entry ? (entry.bust ? "Bust" : flip7Rules.scoreEntry(entry)) : "–"}
        </p>
        <p className="mt-1 min-h-6 text-center text-muted">
          {message || (entry?.flip7 && `${entry.points} plus ${FLIP7_BONUS} for Flip 7`)}
        </p>
      </div>

      {usingCards ? (
        <CardPicker
          key={activeId}
          flip7Taken={flipOwner !== undefined}
          onChange={(value) => void put(value)}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={entry?.bust ?? false}
              onClick={toggleBust}
              className={`btn min-h-14 text-lg ${entry?.bust ? "btn-danger" : "btn-quiet text-danger"}`}
            >
              Bust
            </button>
            <button
              type="button"
              aria-pressed={flip7}
              disabled={flipOwner !== undefined}
              onClick={toggleFlip7}
              className={`btn min-h-14 text-lg leading-tight ${flip7 ? "bg-flip text-navy" : "btn-quiet"}`}
            >
              {flipOwner ? (
                <span className="min-w-0 truncate text-base">{flipOwner.name} has Flip 7</span>
              ) : (
                <>Flip 7 <span className="font-normal">+{FLIP7_BONUS}</span></>
              )}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
              <Key key={digit} onClick={() => typeDigit(digit)}>{digit}</Key>
            ))}
            <span />
            <Key onClick={() => typeDigit(0)}>0</Key>
            <Key onClick={backspace} label="Delete last digit">
              <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.5l5 5M17 9.5l-5 5" />
              </svg>
            </Key>
          </div>
        </>
      )}

      <div className="flex gap-2">
        <button type="button" className="btn btn-quiet" onClick={() => setUsingCards(!usingCards)}>
          {usingCards ? "Keypad" : "Cards"}
        </button>
        {complete ? (
          <button type="button" className="btn btn-primary min-w-0 flex-1" onClick={onSave}>{saveLabel}</button>
        ) : (
          <button
            type="button"
            className="btn btn-primary min-w-0 flex-1"
            disabled={!next}
            onClick={() => next && select(next.id)}
          >
            <span className="truncate">{next ? `Next: ${next.name}` : `Enter ${active.name}’s score`}</span>
          </button>
        )}
      </div>
    </div>
  );
}

function Key({ onClick, label, children }: { onClick: () => void; label?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-[clamp(2.75rem,8dvh,3.75rem)] place-items-center rounded-xl border-2 border-line bg-surface text-3xl font-semibold hover:bg-line active:bg-line"
    >
      {children}
    </button>
  );
}
