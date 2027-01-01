import type { GameDefinition } from "../registry";
import { RoundEntry } from "./RoundEntry";
import { flip7Rules, TARGET, type Flip7Entry } from "./rules";
import { TileArt } from "./TileArt";

export const flip7: GameDefinition<Flip7Entry> = {
  rules: flip7Rules,
  tagline: `First to ${TARGET}, if nobody beats you in the same round`,
  target: TARGET,
  tileColour: "#FFD23F",
  TileArt,
  RoundEntry,
  describeEntry(entry) {
    const score = String(flip7Rules.scoreEntry(entry));
    if (entry.bust) return { text: "Bust", label: "bust, 0", special: false };
    return { text: score, label: entry.flip7 ? `${score} with Flip 7` : score, special: entry.flip7 };
  },
};
