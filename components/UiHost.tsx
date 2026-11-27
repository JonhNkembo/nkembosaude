"use client";
import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { connectUi, type DialogRequest } from "@/lib/ui";

export default function UiHost() {
  const [dialog, setDialog] = useState<DialogRequest | null>(null);
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    connectUi((request) => { if (request) setMessage(null); setDialog(request); }, (text) => setMessage({ id: ++counter.current, text }));
    return () => connectUi(null, null);
  }, []);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 2600);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <>
      {dialog && (
        <Modal title={dialog.title} onClose={() => dialog.resolve(null)}>
          <form onSubmit={(e) => { e.preventDefault(); dialog.resolve(String(new FormData(e.currentTarget).get("value") ?? "")); }} className="space-y-4">
            <p className="text-sm text-slate-600">{dialog.message}</p>
            {dialog.number !== undefined && (
              <input name="value" aria-label={dialog.title} type="number" inputMode="numeric" min={0} step={1} required defaultValue={dialog.number} className="field text-center font-bold" />
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => dialog.resolve(null)} className="press py-3 rounded-2xl bg-slate-100 text-sm font-bold">Cancelar</button>
              <button className={`press py-3 rounded-2xl text-white text-sm font-bold ${dialog.danger ? "bg-red-600" : "bg-sky-600"}`}>{dialog.confirmLabel}</button>
            </div>
          </form>
        </Modal>
      )}
      <div aria-live="polite" className="no-print pointer-events-none fixed z-[70] inset-x-0 bottom-28 lg:bottom-8 flex justify-center px-4">
        {message && (
          <p key={message.id} className="toast flex items-center gap-2 bg-slate-900 text-white text-sm font-semibold rounded-full pl-3 pr-5 py-2.5 shadow-xl">
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-xs"><Icon name="check" /></span>
            {message.text}
          </p>
        )}
      </div>
    </>
  );
}
