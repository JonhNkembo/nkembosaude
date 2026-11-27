"use client";
import { useEffect, useRef, useState } from "react";
import { reply } from "@/lib/assistant";

type Message = { from: "user" | "bot"; text: string };

export default function AssistantTab() {
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Olá! Posso explicar alguns termos e dúvidas frequentes. Experimente as sugestões abaixo." },
  ]);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [messages]);

  function send(question: string) {
    if (!question.trim()) return;
    setMessages((m) => [...m, { from: "user", text: question.trim() }, { from: "bot", text: reply(question) }]);
    setText("");
  }

  return (
    <section className="flex flex-col h-[calc(100dvh-17rem)] min-h-96 lg:h-[calc(100dvh-10rem)] max-w-3xl mx-auto">
      <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-900 mb-3">
        <p className="font-bold"><i className="fa-solid fa-robot text-sky-600" /> Assistente de Apoio Clínico</p>
        <p className="mt-0.5 text-[11px] text-sky-800">Respostas informativas predefinidas. <strong>Não substitui consulta médica.</strong></p>
      </div>
      <div ref={box} aria-live="polite" className="flex-1 overflow-y-auto space-y-3 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
        {messages.map((m, i) => (
          <div key={i} className={m.from === "user" ? "bg-sky-600 text-white p-3 rounded-xl rounded-tr-none ml-auto max-w-[85%]" : "bg-white border border-slate-200 p-3 rounded-xl rounded-tl-none shadow-sm max-w-[85%]"}>{m.text}</div>
        ))}
      </div>
      <div className="flex gap-1.5 overflow-x-auto py-2 text-[11px]">
        {[["Termo: Leucócitos", "O que significa Leucócitos elevados no exame?"], ["Guardar Insulina", "Como armazenar insulina corretamente?"], ["Jejum vs Pós-prandial", "Diferença entre toma em jejum e pós-prandial?"]].map(([label, q]) => (
          <button key={label} onClick={() => send(q)} className="shrink-0 bg-slate-200 hover:bg-slate-300 px-2.5 py-1 rounded-full font-medium">{label}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 mt-1">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva a sua dúvida..." required className="flex-1 min-w-0 border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-base focus:outline-none focus:border-sky-500" />
        <button aria-label="Enviar" className="bg-sky-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-sky-700"><i className="fa-solid fa-paper-plane" /></button>
      </form>
    </section>
  );
}
