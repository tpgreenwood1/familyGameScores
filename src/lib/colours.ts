import type { Player } from "@/games/types";

export const COLOURS = [
  { name: "Sky", value: "#5BB5FF" },
  { name: "Coral", value: "#FF7A6B" },
  { name: "Green", value: "#4CC38A" },
  { name: "Pink", value: "#FF8AC2" },
  { name: "Orange", value: "#FF9F40" },
  { name: "Purple", value: "#C48BFF" },
  { name: "Teal", value: "#35C4C8" },
  { name: "Yellow", value: "#FFD23F" },
  { name: "Indigo", value: "#8F9BFF" },
  { name: "Lime", value: "#A6D93C" },
];

/** The first colour nobody has, or cycles once all are taken. */
export function nextColour(players: Player[]): string {
  const taken = new Set(players.map((p) => p.colour));
  const free = COLOURS.find((c) => !taken.has(c.value));
  return (free ?? COLOURS[players.length % COLOURS.length]!).value;
}
