import { describe, expect, it } from "vitest";
import type { Match } from "../types";
import { scoreHand } from "./calculator";
import { flip7Rules, type Flip7Entry } from "./rules";

const pts = (points: number): Flip7Entry => ({ points, flip7: false, bust: false });
const flip = (points: number): Flip7Entry => ({ points, flip7: true, bust: false });
const bust: Flip7Entry = { points: 0, flip7: false, bust: true };

const match = (...rounds: [Flip7Entry, Flip7Entry][]): Match<Flip7Entry> => ({
  id: "m",
  gameId: "flip7",
  schemaVersion: 1,
  playerIds: ["a", "b"],
  rounds: rounds.map(([a, b]) => ({ entries: { a, b } })),
  createdAt: "",
});

describe("scoring", () => {
  it("adds 15 for Flip 7 and records 0 for a bust", () => {
    expect(flip7Rules.scoreEntry(pts(40))).toBe(40);
    expect(flip7Rules.scoreEntry(flip(40))).toBe(55);
    expect(flip7Rules.scoreEntry(bust)).toBe(0);
  });
});

describe("validation", () => {
  it("accepts 0 to 156, and 171 with the bonus", () => {
    expect(flip7Rules.validateRound({ a: pts(0), b: flip(156) })).toEqual([]);
    expect(flip7Rules.scoreEntry(flip(156))).toBe(171);
  });
  it.each([157, -1, 1.5, NaN])("rejects %s", (n) => {
    expect(flip7Rules.validateRound({ a: pts(n), b: pts(1) })).toHaveLength(1);
  });
  it("blocks a second Flip 7 in a round", () => {
    expect(flip7Rules.validateRound({ a: flip(30), b: flip(40) })).toHaveLength(1);
  });
  it("blocks Bust with Flip 7, and a bust with points", () => {
    expect(flip7Rules.validateRound({ a: { points: 0, flip7: true, bust: true } })).toHaveLength(1);
    expect(flip7Rules.validateRound({ a: { points: 9, flip7: false, bust: true } })).toHaveLength(1);
  });
});

describe("status", () => {
  it("is unfinished with no rounds or below 200", () => {
    expect(flip7Rules.status(match())).toEqual({ finished: false, totals: { a: 0, b: 0 } });
    expect(flip7Rules.status(match([pts(100), pts(99)], [pts(99), pts(99)])).finished).toBe(false);
  });
  it("finishes at exactly 200", () => {
    expect(flip7Rules.status(match([pts(100), pts(0)], [pts(100), pts(0)]))).toMatchObject({
      finished: true,
      winnerIds: ["a"],
    });
  });
  it("makes 212 beat 205 after the same round", () => {
    expect(flip7Rules.status(match([pts(150), pts(100)], [pts(55), pts(112)]))).toEqual({
      finished: true,
      totals: { a: 205, b: 212 },
      winnerIds: ["b"],
    });
  });
  it("plays on after a tie at 200 or more, until someone leads", () => {
    const tie: [Flip7Entry, Flip7Entry] = [pts(105), pts(105)];
    expect(flip7Rules.status(match(tie, tie)).finished).toBe(false);
    expect(flip7Rules.status(match(tie, tie, [bust, pts(1)]))).toMatchObject({ winnerIds: ["b"] });
  });
});

describe("card calculator", () => {
  it("doubles number cards only, then adds plus-cards", () => {
    expect(scoreHand({ numbers: [5, 10], plus: [4, 10], double: true })).toEqual(pts(44));
  });
  it("switches Flip 7 on at seven number cards, up to the 171 maximum", () => {
    const best = scoreHand({ numbers: [6, 7, 8, 9, 10, 11, 12], plus: [2, 4, 6, 8, 10], double: true });
    expect(best).toEqual(flip(156));
  });
});
