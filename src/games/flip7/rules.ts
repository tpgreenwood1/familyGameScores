import type { GameRules } from "../types";

export type Flip7Entry = { points: number; flip7: boolean; bust: boolean };

export const TARGET = 200;
export const FLIP7_BONUS = 15;
/** 12 down to 6 doubled (126) plus all five plus-cards (30). Excludes the Flip 7 bonus. */
export const MAX_POINTS = 156;

export const flip7Rules: GameRules<Flip7Entry> = {
  id: "flip7",
  name: "Flip 7",
  minPlayers: 2,

  validateRound(entries) {
    const all = Object.values(entries);
    const problems: string[] = [];
    if (all.some((e) => !Number.isInteger(e.points) || e.points < 0 || e.points > MAX_POINTS)) {
      problems.push(`Scores must be whole numbers from 0 to ${MAX_POINTS}.`);
    }
    if (all.some((e) => e.bust && e.flip7)) {
      problems.push("A player can’t have both Bust and Flip 7.");
    }
    if (all.some((e) => e.bust && e.points !== 0)) {
      problems.push("A bust scores 0.");
    }
    if (all.filter((e) => e.flip7).length > 1) {
      problems.push("Only one player can have Flip 7 in a round.");
    }
    return problems;
  },

  scoreEntry(entry) {
    return entry.bust ? 0 : entry.points + (entry.flip7 ? FLIP7_BONUS : 0);
  },

  status(match) {
    const totals: Record<string, number> = {};
    for (const id of match.playerIds) {
      totals[id] = match.rounds.reduce((sum, { entries }) => {
        const entry = entries[id];
        return sum + (entry ? flip7Rules.scoreEntry(entry) : 0);
      }, 0);
    }
    const best = Math.max(...Object.values(totals));
    const leaders = match.playerIds.filter((id) => totals[id] === best);
    // A tie for highest at 200 or more means everyone plays another round.
    return best >= TARGET && leaders.length === 1
      ? { finished: true, totals, winnerIds: leaders }
      : { finished: false, totals };
  },
};
