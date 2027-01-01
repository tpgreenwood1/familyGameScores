import type { ComponentType } from "react";
import { flip7 } from "./flip7";
import type { GameRules, Player } from "./types";

export type RoundEntryProps<Entry> = {
  /** In seat order. */
  players: Player[];
  entries: Record<string, Entry>;
  /** Whose score to start on; otherwise the first player without one. */
  initialPlayerId?: string;
  onChange: (entries: Record<string, Entry>) => void;
  onSave: () => void;
  saveLabel: string;
};

export type GameDefinition<Entry = unknown> = {
  rules: GameRules<Entry>;
  tagline: string;
  /** The score players race to. */
  target: number;
  /** Background of the home tile, dark enough or light enough for navy text. */
  tileColour: string;
  TileArt: ComponentType;
  RoundEntry: ComponentType<RoundEntryProps<Entry>>;
  /** How a saved score reads in the round-by-round table. */
  describeEntry: (entry: Entry) => { text: string; label: string; special: boolean };
};

// Each game only ever receives its own entries, so the entry type can be dropped here.
const register = <Entry,>(game: GameDefinition<Entry>) => game as unknown as GameDefinition;

export const games: GameDefinition[] = [register(flip7)];

export const findGame = (id: string | null) => games.find((game) => game.rules.id === id);
