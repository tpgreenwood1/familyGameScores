import type { Player } from "@/games/types";

export const MAX_NAME_LENGTH = 20;

/** Returns what is wrong with a name, or null if it can be used. */
export function nameProblem(name: string, others: Player[]): string | null {
  const wanted = name.trim();
  if (!wanted) return "Enter a name.";
  const taken = others.some((p) => p.name.toLowerCase() === wanted.toLowerCase());
  return taken ? `There’s already a player called ${wanted}. Try adding an initial.` : null;
}
