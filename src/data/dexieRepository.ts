import Dexie, { type EntityTable } from "dexie";
import type { Match, Player } from "@/games/types";
import { currentColour } from "@/lib/colours";
import { parseBackup, serialiseBackup } from "./backup";
import type { Repository } from "./repository";

type Database = Dexie & {
  players: EntityTable<Player, "id">;
  matches: EntityTable<Match, "id">;
};

export function createDexieRepository(name = "family-scorekeeper"): Repository {
  const db = new Dexie(name) as Database;
  db.version(1).stores({ players: "id, createdAt", matches: "id, createdAt" });

  return {
    players: {
      async list({ includeArchived = false } = {}) {
        const saved = await db.players.orderBy("createdAt").toArray();
        const players = saved.map((p) => ({ ...p, colour: currentColour(p.colour) }));
        return includeArchived ? players : players.filter((p) => !p.archivedAt);
      },
      async save(player) {
        await db.players.put(player);
      },
      async archive(id) {
        await db.players.update(id, { archivedAt: new Date().toISOString() });
      },
    },
    matches: {
      list: () => db.matches.orderBy("createdAt").reverse().toArray(),
      get: (id) => db.matches.get(id),
      async save(match) {
        await db.matches.put(match);
      },
      delete: (id) => db.matches.delete(id),
    },
    backup: {
      async export() {
        const [players, matches] = await db.transaction("r", db.players, db.matches, () =>
          Promise.all([db.players.toArray(), db.matches.toArray()]),
        );
        return serialiseBackup({ players, matches }, new Date().toISOString());
      },
      async import(json) {
        const { players, matches } = parseBackup(json);
        await db.transaction("rw", db.players, db.matches, async () => {
          await Promise.all([db.players.clear(), db.matches.clear()]);
          await db.players.bulkPut(players);
          await db.matches.bulkPut(matches);
        });
      },
    },
  };
}
