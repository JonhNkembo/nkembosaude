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
    <section className="flex flex-col h-[calc(100dvh-17rem)] min-h-96 lg:h-[calc(100dvh-13rem)] max-w-3xl mx-auto">
      <div className="bg-leaf-tint border border-leaf/20 rounded-2xl p-3.5 text-leaf mb-3">
        <p className="font-bold"><i className="fa-solid fa-comment-medical" /> Assistente de apoio clínico</p>
        <p className="mt-0.5 text-sm text-ink/80">Respostas informativas predefinidas. <strong>Não substitui consulta médica.</strong></p>
      </div>
      <div ref={box} aria-live="polite" className="flex-1 overflow-y-auto space-y-3 p-3 bg-wash/60 rounded-2xl border border-line text-[15px] leading-relaxed">
        {messages.map((m, i) => (
          <div key={i} className={m.from === "user" ? "bg-leaf text-white p-3 rounded-2xl rounded-tr-md ml-auto max-w-[85%]" : "bg-surface border border-line p-3 rounded-2xl rounded-tl-md max-w-[85%]"}>{m.text}</div>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto py-2.5 text-sm">
        {[["Termo: Leucócitos", "O que significa Leucócitos elevados no exame?"], ["Guardar insulina", "Como armazenar insulina corretamente?"], ["Jejum ou pós-prandial", "Diferença entre toma em jejum e pós-prandial?"]].map(([label, q]) => (
          <button key={label} onClick={() => send(q)} className="shrink-0 bg-surface border border-line hover:bg-wash px-3.5 py-2 rounded-full font-semibold">{label}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva a sua dúvida..." required className="field flex-1 mt-0" />
        <button aria-label="Enviar" className="btn btn-primary px-5"><i className="fa-solid fa-paper-plane" /></button>
      </form>
    </section>
  );
}
