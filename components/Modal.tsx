"use client";
import { useEffect } from "react";

// No telemóvel abre a partir de baixo; em ecrãs maiores fica ao centro.
export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div className="scrim fixed inset-0 bg-forest/60 z-50 flex items-end sm:items-center justify-center sm:p-4 text-left text-ink">
      <div role="dialog" aria-modal="true" aria-label={title} className="sheet print-area safe-bottom bg-surface rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto px-5 pt-3 sm:pt-5 space-y-4 shadow-2xl">
        <div aria-hidden className="no-print sm:hidden mx-auto h-1.5 w-10 rounded-full bg-line" />
        <div className="flex justify-between items-center gap-3 border-b border-line pb-3">
          <h3 className="font-display text-xl font-bold tracking-tight">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Fechar" className="no-print icon-btn border-transparent"><i className="fa-solid fa-xmark text-lg" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
