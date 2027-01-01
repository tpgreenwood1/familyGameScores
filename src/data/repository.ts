import type { Match, Player } from "@/games/types";

/** The only way the UI reads or writes saved data. All async, so a remote version can replace it. */
export interface Repository {
  players: {
    /** Oldest first. Archived players are left out unless asked for. */
    list(options?: { includeArchived?: boolean }): Promise<Player[]>;
    save(player: Player): Promise<void>;
    archive(id: string): Promise<void>;
  };
  matches: {
    /** Newest first. */
    list(): Promise<Match[]>;
    get(id: string): Promise<Match | undefined>;
    save(match: Match): Promise<void>;
    delete(id: string): Promise<void>;
  };
  backup: {
    /** Everything on this phone, as JSON text. */
    export(): Promise<string>;
    /** Replaces everything on this phone. Throws, changing nothing, if the text is not a backup. */
    import(json: string): Promise<void>;
  };
}
