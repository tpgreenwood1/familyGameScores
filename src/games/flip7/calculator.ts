import type { Flip7Entry } from "./rules";

export const NUMBER_CARDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const PLUS_CARDS = [2, 4, 6, 8, 10];
export const CARDS_FOR_FLIP7 = 7;

export type Hand = { numbers: number[]; plus: number[]; double: boolean };

export const EMPTY_HAND: Hand = { numbers: [], plus: [], double: false };

const sum = (cards: number[]) => cards.reduce((a, b) => a + b, 0);

/** x2 doubles the number cards only; plus-cards are added after. */
export function scoreHand(hand: Hand): Flip7Entry {
  return {
    points: sum(hand.numbers) * (hand.double ? 2 : 1) + sum(hand.plus),
    flip7: hand.numbers.length === CARDS_FOR_FLIP7,
    bust: false,
  };
}
