"use client";
import { useEffect, useRef, useState } from "react";
import { reply } from "@/lib/assistant";
import Icon from "./Icon";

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
    <section className="flex flex-col h-[calc(100dvh-19rem)] min-h-72 lg:h-[calc(100dvh-16rem)] max-w-3xl mx-auto">
      <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-900 mb-3">
        <p className="font-bold"><Icon name="robot" className="mr-1 text-sky-600" /> Assistente de Apoio Clínico</p>
        <p className="mt-0.5 text-[11px] text-sky-800">Respostas informativas predefinidas. <strong>Não substitui consulta médica.</strong></p>
      </div>
      <div ref={box} aria-live="polite" className="flex-1 overflow-y-auto space-y-3 p-2 bg-white rounded-3xl shadow-sm text-sm">
        {messages.map((m, i) => (
          <div key={i} className={m.from === "user" ? "pop bg-sky-600 text-white p-3 rounded-2xl rounded-br-md ml-auto w-fit max-w-[85%]" : "pop bg-slate-100 p-3 rounded-2xl rounded-bl-md w-fit max-w-[85%]"}>{m.text}</div>
        ))}
      </div>
      <div data-noswipe className="no-scrollbar flex gap-1.5 overflow-x-auto py-2.5 text-xs">
        {[["Termo: Leucócitos", "O que significa Leucócitos elevados no exame?"], ["Guardar Insulina", "Como armazenar insulina corretamente?"], ["Jejum vs Pós-prandial", "Diferença entre toma em jejum e pós-prandial?"]].map(([label, q]) => (
          <button key={label} onClick={() => send(q)} className="press shrink-0 bg-white shadow-sm px-3.5 py-2 rounded-full font-semibold">{label}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 mt-1">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva a sua dúvida..." required className="flex-1 min-w-0 border border-slate-200 bg-white rounded-full px-4 py-3 text-base focus:outline-none focus:border-sky-500" />
        <button aria-label="Enviar" className="press shrink-0 bg-sky-600 text-white w-12 h-12 rounded-full flex items-center justify-center"><Icon name="send" /></button>
      </form>
    </section>
  );
}
