"use client";
import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Screen } from "@/components/Screen";
import { repository } from "@/data";
import { useInstallPrompt, useIsInstalled } from "@/lib/device";

export default function Settings() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{ text: string; failed?: boolean } | null>(null);
  const install = useInstallPrompt();
  const installed = useIsInstalled();

  async function exportBackup() {
    const json = await repository.backup.export();
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `family-scores-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    // Some browsers read the file after click() returns.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setMessage({ text: "Backup exported. Keep the file somewhere other than this phone." });
  }

  async function importBackup(chosen: File) {
    setFile(null);
    try {
      await repository.backup.import(await chosen.text());
      setMessage({ text: "Backup imported. Your players and games are back." });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "The import failed.", failed: true });
    }
  }

  return (
    <Screen title="Settings" back={{ href: "/", label: "Back to home" }}>
      <section className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-surface p-4">
        <h2 className="text-xl font-bold">Backup</h2>
        <p className="text-muted">
          Players and games are saved only on this phone. Export a file to keep a copy or move to another phone.
        </p>
        <button type="button" className="btn bg-action text-on-action" onClick={exportBackup}>Export backup</button>
        <button type="button" className="btn btn-quiet" onClick={() => fileInput.current?.click()}>Import backup</button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Backup file"
          className="hidden"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setMessage(null);
            event.target.value = "";
          }}
        />
        <p aria-live="polite" className={message?.failed ? "text-danger" : ""}>{message?.text}</p>
      </section>

      {!installed && (
        <section id="install" className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-surface p-4">
          <h2 className="text-xl font-bold">Add to home screen</h2>
          <p className="text-muted">
            It opens like any other app, works without internet, and your phone is less likely to clear your scores.
          </p>
          {install ? (
            <button type="button" className="btn bg-action text-on-action" onClick={install}>Add to home screen</button>
          ) : (
            <ul className="list-disc space-y-1 pl-5">
              <li>iPhone: in Safari, tap Share, then Add to Home Screen.</li>
              <li>Android: in Chrome, open the menu, then tap Add to Home screen.</li>
            </ul>
          )}
          <p className="text-muted">
            On iPhone, the home screen app keeps its own scores. If you’ve already played in Safari, export a backup first and import it there.
          </p>
        </section>
      )}

      {file && (
        <ConfirmDialog title="Replace everything on this phone?" confirmLabel="Import and replace" onConfirm={() => void importBackup(file)} onCancel={() => setFile(null)}>
          The players and games in {file.name} will replace all the ones saved here.
        </ConfirmDialog>
      )}
    </Screen>
  );
}
