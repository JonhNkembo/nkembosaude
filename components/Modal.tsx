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
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center sm:p-4 text-left text-slate-800">
      <div role="dialog" aria-modal="true" aria-label={title} className="print-area safe-bottom bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto p-5 space-y-3 shadow-2xl">
        <div className="flex justify-between items-center gap-3 border-b border-slate-200 pb-3">
          <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Fechar" className="no-print text-slate-400 hover:text-slate-700 text-lg w-9 h-9">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
