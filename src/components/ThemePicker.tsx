"use client";
import { useEffect, useState } from "react";
import { currentTheme, setTheme, THEMES, type ThemeId } from "@/lib/theme";
import { Avatar } from "./Avatar";

export function ThemePicker() {
  const [theme, choose] = useState<ThemeId | null>(null);
  useEffect(() => choose(currentTheme()), []);

  return (
    <fieldset className="card p-4">
      <legend className="sr-only">Theme</legend>
      <h2 className="mb-3 font-display text-xl">Theme</h2>
      <div className="grid grid-cols-3 gap-2">
        {THEMES.map(({ id, name }) => (
          <label key={id} className="cursor-pointer text-center">
            <input
              type="radio"
              name="theme"
              className="peer sr-only"
              checked={theme === id}
              onChange={() => {
                setTheme(id);
                choose(id);
              }}
            />
            <span
              className="block rounded-2xl border-4 border-transparent peer-checked:border-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2"
              aria-hidden="true"
            >
              <span data-theme={id} className="relative isolate flex h-28 flex-col overflow-hidden rounded-xl p-2">
                {/* The real scenery at a quarter of its size. */}
                <span className="scenery absolute top-0 left-0 -z-10 size-[400%] origin-top-left scale-25" />
                <span className="mx-2 grid flex-1 place-items-center rounded-lg bg-flip">
                  <Avatar id="a" colour="#36A2FF" crown className="mt-2 size-9" />
                </span>
                <span className="mx-2 mt-2 h-4 rounded-md bg-action" />
              </span>
            </span>
            <span className="mt-1 block text-sm peer-checked:font-bold">{name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
