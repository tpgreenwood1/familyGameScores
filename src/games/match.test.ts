import { describe, expect, it } from "vitest";
import { flip7Rules, type Flip7Entry } from "./flip7/rules";
import { createMatch, dealerId, editRound, saveRound, setDraft, undoRound } from "./match";
import type { Match } from "./types";

const pts = (points: number): Flip7Entry => ({ points, flip7: false, bust: false });
const entries = (a: number, b: number) => ({ a: pts(a), b: pts(b) });

function play(...rounds: [number, number][]): Match<Flip7Entry> {
  let match = createMatch("flip7", ["a", "b"], "m", "t0") as Match<Flip7Entry>;
  rounds.forEach(([a, b], i) => {
    match = saveRound(setDraft(match, entries(a, b)), flip7Rules, `t${i + 1}`);
  });
  return match;
}

describe("match", () => {
  it("moves the draft into rounds on save", () => {
    const match = play([10, 20]);
    expect(match.rounds).toEqual([{ entries: entries(10, 20) }]);
    expect(match.draft).toBeUndefined();
  });

  it("refuses to save an incomplete round", () => {
    const match = setDraft(play(), { a: pts(5) });
    expect(() => saveRound(match, flip7Rules, "t")).toThrow("Every player needs a score.");
  });

  it("does not count the draft", () => {
    const match = setDraft(play([10, 20]), { a: pts(99) });
    expect(flip7Rules.status(match).totals).toEqual({ a: 10, b: 20 });
  });

  it("undo puts the last round back into the draft and reopens the game", () => {
    const finished = play([150, 100], [55, 112]);
    expect(finished).toMatchObject({ winnerIds: ["b"], finishedAt: "t2" });
    const undone = undoRound(finished, flip7Rules, "t3");
    expect(undone.rounds).toHaveLength(1);
    expect(undone.draft).toEqual(entries(55, 112));
    expect(undone.finishedAt).toBeUndefined();
    expect(undone.winnerIds).toBeUndefined();
  });

  it("editing round 2 recalculates totals and the winner, keeping later rounds", () => {
    const finished = play([50, 50], [90, 20], [70, 100]);
    expect(finished.winnerIds).toEqual(["a"]);

    const flipped = editRound(finished, 1, entries(10, 90), flip7Rules, "t9");
    expect(flipped).toMatchObject({ winnerIds: ["b"], finishedAt: "t3" });

    const reopened = editRound(finished, 1, entries(0, 0), flip7Rules, "t9");
    expect(reopened.rounds).toHaveLength(3);
    expect(reopened.winnerIds).toBeUndefined();
    expect(reopened.finishedAt).toBeUndefined();
  });

  it("moves the deal along each round", () => {
    expect(dealerId(play())).toBe("a");
    expect(dealerId(play([1, 1]))).toBe("b");
    expect(dealerId(play([1, 1], [1, 1]))).toBe("a");
  });
});
