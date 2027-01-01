"use client";
import { useEffect, useId, useRef } from "react";

/** Shown while mounted. Escape and the cancel button both call onCancel. */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: {
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm overscroll-contain rounded-3xl bg-surface p-6 text-ink backdrop:bg-black/60"
    >
      <h2 id={titleId} className="text-xl font-bold break-words">{title}</h2>
      <div className="mt-2 text-muted">{children}</div>
      <div className="mt-6 flex flex-col gap-3">
        <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        <button type="button" className="btn btn-quiet" onClick={onCancel}>{cancelLabel}</button>
      </div>
    </dialog>
  );
}
