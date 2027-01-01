import type { Match, Player } from "@/games/types";

const APP = "family-scorekeeper";
const VERSION = 1;

type Data = { players: Player[]; matches: Match[] };

export function serialiseBackup(data: Data, now: string): string {
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: now, ...data }, null, 2);
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isPlayer = (v: unknown): v is Player =>
  isObject(v) && [v.id, v.name, v.colour, v.createdAt].every((s) => typeof s === "string");

const isMatch = (v: unknown, playerIds: Set<unknown>): v is Match =>
  isObject(v) &&
  [v.id, v.gameId, v.createdAt].every((s) => typeof s === "string") &&
  Array.isArray(v.playerIds) &&
  v.playerIds.length > 0 &&
  v.playerIds.every((id) => playerIds.has(id)) &&
  Array.isArray(v.rounds) &&
  v.rounds.every((r) => isObject(r) && isObject(r.entries)) &&
  (v.draft === undefined || isObject(v.draft));

export function parseBackup(json: string): Data {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("That file isn’t a Family Scorekeeper backup.");
  }
  if (!isObject(data) || data.app !== APP) {
    throw new Error("That file isn’t a Family Scorekeeper backup.");
  }
  if (data.version !== VERSION) {
    throw new Error("That backup was made by a different version of the app.");
  }
  const { players, matches } = data;
  if (Array.isArray(players) && players.every(isPlayer) && Array.isArray(matches)) {
    const ids = new Set(players.map((p) => p.id));
    if (matches.every((m) => isMatch(m, ids))) return { players, matches };
  }
  throw new Error("That backup is damaged, so nothing was changed.");
}
