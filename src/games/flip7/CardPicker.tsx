"use client";
import { useState } from "react";
import { CARDS_FOR_FLIP7, EMPTY_HAND, NUMBER_CARDS, PLUS_CARDS, scoreHand, type Hand } from "./calculator";
import type { Flip7Entry } from "./rules";

const toggle = (cards: number[], card: number) =>
  cards.includes(card) ? cards.filter((c) => c !== card) : [...cards, card];

/** Tap the cards in front of a player and the score is worked out. */
export function CardPicker({
  flip7Taken,
  onChange,
}: {
  flip7Taken: boolean;
  onChange: (entry: Flip7Entry | undefined) => void;
}) {
  const [hand, setHand] = useState<Hand>(EMPTY_HAND);

  function change(next: Hand) {
    setHand(next);
    const empty = !next.numbers.length && !next.plus.length && !next.double;
    onChange(empty ? undefined : scoreHand(next));
  }

  // Seven number cards is a Flip 7, which only one player can have.
  const limit = flip7Taken ? CARDS_FOR_FLIP7 - 1 : CARDS_FOR_FLIP7;
  const full = hand.numbers.length >= limit;

  return (
    <div className="grid grid-cols-5 gap-2">
      {NUMBER_CARDS.map((n) => (
        <Card
          key={n}
          on={hand.numbers.includes(n)}
          disabled={full && !hand.numbers.includes(n)}
          onClick={() => change({ ...hand, numbers: toggle(hand.numbers, n) })}
        >
          {n}
        </Card>
      ))}
      <Card wide on={hand.double} onClick={() => change({ ...hand, double: !hand.double })}>x2</Card>
      {PLUS_CARDS.map((n) => (
        <Card
          key={n}
          on={hand.plus.includes(n)}
          onClick={() => change({ ...hand, plus: toggle(hand.plus, n) })}
        >
          +{n}
        </Card>
      ))}
    </div>
  );
}

function Card({
  on,
  wide,
  disabled,
  onClick,
  children,
}: {
  on: boolean;
  wide?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`h-16 rounded-xl border-2 text-2xl font-bold disabled:opacity-40 ${wide ? "col-span-2" : ""} ${
        on ? "border-navy bg-flip text-navy" : "border-line bg-surface"
      }`}
    >
      {children}
    </button>
  );
}
