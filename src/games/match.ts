// Operations on a match that are the same for every game. Pure: no React, no storage.
import type { GameRules, Match } from "./types";

export const SCHEMA_VERSION = 1;

type Entries<Entry> = Record<string, Entry>;

export function createMatch(
  gameId: string,
  playerIds: string[],
  id: string,
  now: string,
): Match {
  return { id, gameId, schemaVersion: SCHEMA_VERSION, playerIds, rounds: [], createdAt: now };
}

/** Sets or clears the winner to agree with the saved rounds. */
function settle<Entry>(match: Match<Entry>, rules: GameRules<Entry>, now: string): Match<Entry> {
  const { finishedAt, winnerIds: _previous, ...rest } = match;
  const status = rules.status(match);
  return status.finished
    ? { ...rest, finishedAt: finishedAt ?? now, winnerIds: status.winnerIds }
    : rest;
}

export function setDraft<Entry>(match: Match<Entry>, draft: Entries<Entry>): Match<Entry> {
  const { draft: _previous, ...rest } = match;
  return Object.keys(draft).length ? { ...rest, draft } : rest;
}

/** Problems that stop these entries being saved as a round. */
export function roundProblems<Entry>(
  match: Match<Entry>,
  entries: Entries<Entry>,
  rules: GameRules<Entry>,
): string[] {
  if (!match.playerIds.every((id) => entries[id])) return ["Every player needs a score."];
  return rules.validateRound(entries);
}

function assertValid<Entry>(match: Match<Entry>, entries: Entries<Entry>, rules: GameRules<Entry>) {
  const problems = roundProblems(match, entries, rules);
  if (problems.length) throw new Error(problems.join(" "));
}

export function saveRound<Entry>(
  match: Match<Entry>,
  rules: GameRules<Entry>,
  now: string,
): Match<Entry> {
  const { draft: entries = {}, ...rest } = match;
  assertValid(match, entries, rules);
  return settle({ ...rest, rounds: [...match.rounds, { entries }] }, rules, now);
}

export function editRound<Entry>(
  match: Match<Entry>,
  index: number,
  entries: Entries<Entry>,
  rules: GameRules<Entry>,
  now: string,
): Match<Entry> {
  assertValid(match, entries, rules);
  const rounds = match.rounds.map((round, i) => (i === index ? { entries } : round));
  return settle({ ...match, rounds }, rules, now);
}

/** Removes the last saved round and puts its scores back into the draft. */
export function undoRound<Entry>(
  match: Match<Entry>,
  rules: GameRules<Entry>,
  now: string,
): Match<Entry> {
  const last = match.rounds.at(-1);
  if (!last) return match;
  return settle({ ...match, rounds: match.rounds.slice(0, -1), draft: last.entries }, rules, now);
}

/** The deal starts with the first player chosen and moves along each round. */
export function dealerId(match: Match): string | undefined {
  return match.playerIds[match.rounds.length % match.playerIds.length];
}
