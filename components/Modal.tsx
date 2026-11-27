"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

// No telemóvel é um painel que sobe e se fecha arrastando; no computador fica ao centro.
export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, []);

  const release = () => {
    if (drag > 100) onClose();
    start.current = null;
    setDrag(0);
  };

  // O portal evita que as animações das secções prendam a janela
  return createPortal(
    <div className="backdrop fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4 text-left text-slate-800">
      <div role="dialog" aria-modal="true" aria-label={title}
        style={drag ? { transform: `translateY(${drag}px)` } : undefined}
        className="sheet print-area safe-bottom bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain px-5 pb-5 shadow-2xl">
        <div className="sticky top-0 z-10 bg-white pb-3 mb-3 border-b border-slate-100 touch-none"
          onTouchStart={(e) => { start.current = e.touches[0].clientY; }}
          onTouchMove={(e) => { if (start.current !== null) setDrag(Math.max(0, e.touches[0].clientY - start.current)); }}
          onTouchEnd={release} onTouchCancel={release}>
          <div className="no-print sm:invisible mx-auto mt-2 mb-3 h-1.5 w-11 rounded-full bg-slate-300" />
          <div className="flex justify-between items-center gap-3">
            <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
            <button type="button" onClick={onClose} aria-label="Fechar" className="no-print press w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"><Icon name="close" /></button>
          </div>
        </div>
        <div className="space-y-3">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
