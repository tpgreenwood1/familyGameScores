export type Player = {
  id: string;
  name: string;
  colour: string;
  createdAt: string;
  /** Removing a player archives them, so history keeps the name. */
  archivedAt?: string;
};

export type Match<Entry = unknown> = {
  id: string;
  gameId: string;
  schemaVersion: number;
  /** Seating order. */
  playerIds: string[];
  rounds: { entries: Record<string, Entry> }[];
  /** The round being typed, not yet counted. */
  draft?: Record<string, Entry>;
  createdAt: string;
  finishedAt?: string;
  winnerIds?: string[];
};

export type MatchStatus =
  | { finished: false; totals: Record<string, number> }
  | { finished: true; totals: Record<string, number>; winnerIds: string[] };

export interface GameRules<Entry> {
  id: string;
  name: string;
  minPlayers: number;
  maxPlayers?: number;
  /** Returns a message per problem; empty means the round is valid. */
  validateRound(entries: Record<string, Entry>): string[];
  scoreEntry(entry: Entry): number;
  status(match: Match<Entry>): MatchStatus;
}
