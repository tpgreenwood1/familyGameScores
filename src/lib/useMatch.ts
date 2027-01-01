"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { repository } from "@/data";
import type { Match, Player } from "@/games/types";

type State =
  | { status: "loading" | "missing" }
  | { status: "ready"; match: Match; players: Player[] };

/** Loads a match and its players in seat order. Every update is saved immediately. */
export function useMatch(id: string | null) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [saveError, setSaveError] = useState(false);
  // Holds the newest match so quick taps never build on an old one.
  const latest = useRef<Match | null>(null);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    latest.current = null;
    void (async () => {
      const [match, all] = await Promise.all([
        id ? repository.matches.get(id) : undefined,
        repository.players.list({ includeArchived: true }),
      ]);
      if (cancelled) return;
      if (!match) return setState({ status: "missing" });
      latest.current = match;
      const players = match.playerIds.flatMap((pid) => all.find((p) => p.id === pid) ?? []);
      setState({ status: "ready", match, players });
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const update = useCallback((change: (match: Match) => Match) => {
    if (!latest.current) return;
    const match = change(latest.current);
    latest.current = match;
    setState((s) => (s.status === "ready" ? { ...s, match } : s));
    repository.matches.save(match).then(
      () => setSaveError(false),
      () => setSaveError(true),
    );
  }, []);

  return { state, update, saveError };
}
