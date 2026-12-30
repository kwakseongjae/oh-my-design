import { useEffect, useRef, type ReactNode } from "react";

/** A window over the page. The browser keeps the keyboard inside it, closes it on Escape and goes back to where it was opened. */
export function Window({ label, close, onClose, children }: { label: string; close: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} className="ny-window" aria-label={label} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        {children}
        <button type="button" className="ny-btn ny-btn-quiet" onClick={() => dialog.current?.close()}>{close}</button>
      </div>
    </dialog>
  );
}
