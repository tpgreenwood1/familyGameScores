import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import type { Match, Player } from "@/games/types";
import { createDexieRepository } from "./dexieRepository";
import type { Repository } from "./repository";

const player = (id: string, createdAt: string): Player => ({ id, name: id, colour: "#fff", createdAt });
const match = (id: string, createdAt: string): Match => ({
  id,
  gameId: "flip7",
  schemaVersion: 1,
  playerIds: ["ann", "bob"],
  rounds: [{ entries: { ann: { points: 5 }, bob: { points: 6 } } }],
  draft: { ann: { points: 1 } },
  createdAt,
});

let repo: Repository;
let count = 0;
beforeEach(async () => {
  repo = createDexieRepository(`test-${count++}`);
  await repo.players.save(player("bob", "2"));
  await repo.players.save(player("ann", "1"));
});

describe("repository", () => {
  it("lists players oldest first and hides archived ones unless asked", async () => {
    await repo.players.archive("ann");
    expect((await repo.players.list()).map((p) => p.id)).toEqual(["bob"]);
    expect((await repo.players.list({ includeArchived: true })).map((p) => p.id)).toEqual(["ann", "bob"]);
  });

  it("shows players saved with an old colour in its replacement", async () => {
    await repo.players.save({ ...player("cat", "3"), colour: "#5BB5FF" });
    expect((await repo.players.list()).map((p) => p.colour)).toEqual(["#fff", "#fff", "#36A2FF"]);
  });

  it("lists matches newest first, and deletes", async () => {
    await repo.matches.save(match("old", "1"));
    await repo.matches.save(match("new", "2"));
    expect((await repo.matches.list()).map((m) => m.id)).toEqual(["new", "old"]);
    await repo.matches.delete("new");
    expect(await repo.matches.get("new")).toBeUndefined();
  });

  it("restores an export into an empty phone, replacing what was there", async () => {
    await repo.matches.save(match("m", "1"));
    const json = await repo.backup.export();

    const other = createDexieRepository(`test-${count++}`);
    await other.players.save(player("stranger", "0"));
    await other.backup.import(json);

    expect((await other.players.list()).map((p) => p.id)).toEqual(["ann", "bob"]);
    expect(await other.matches.list()).toEqual([match("m", "1")]);
  });

  it.each([
    ["not JSON", "hello"],
    ["another app’s file", '{"players":[],"matches":[]}'],
    ["a newer version", '{"app":"family-scorekeeper","version":2,"players":[],"matches":[]}'],
    ["a match with an unknown player", JSON.stringify({ app: "family-scorekeeper", version: 1, players: [], matches: [match("m", "1")] })],
  ])("rejects %s and changes nothing", async (_name, json) => {
    await expect(repo.backup.import(json)).rejects.toThrow();
    expect(await repo.players.list()).toHaveLength(2);
  });
});
