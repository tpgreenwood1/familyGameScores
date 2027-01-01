import type { Player } from "@/games/types";

export const COLOURS = [
  { name: "Sky", value: "#36A2FF" },
  { name: "Coral", value: "#FF6650" },
  { name: "Green", value: "#22C07A" },
  { name: "Pink", value: "#FF74B4" },
  { name: "Orange", value: "#FF9A1F" },
  { name: "Purple", value: "#B47CFF" },
  { name: "Teal", value: "#1FC2C7" },
  { name: "Yellow", value: "#FFD23F" },
  { name: "Indigo", value: "#7C8EFF" },
  { name: "Lime", value: "#9AD62B" },
];

/** Players saved before the colours changed still hold the old value. */
const REPLACED: Record<string, string> = {
  "#5BB5FF": "#36A2FF",
  "#FF7A6B": "#FF6650",
  "#4CC38A": "#22C07A",
  "#FF8AC2": "#FF74B4",
  "#FF9F40": "#FF9A1F",
  "#C48BFF": "#B47CFF",
  "#35C4C8": "#1FC2C7",
  "#8F9BFF": "#7C8EFF",
  "#A6D93C": "#9AD62B",
};

export const currentColour = (colour: string) => REPLACED[colour] ?? colour;

/** The first colour nobody has, or cycles once all are taken. */
export function nextColour(players: Player[]): string {
  const taken = new Set(players.map((p) => p.colour));
  const free = COLOURS.find((c) => !taken.has(c.value));
  return (free ?? COLOURS[players.length % COLOURS.length]!).value;
}
