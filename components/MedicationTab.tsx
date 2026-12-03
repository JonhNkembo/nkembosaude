"use client";
import { useState } from "react";
import Modal from "./Modal";
import { supabase } from "@/lib/supabase";
import { formatDate, isOverdue, today } from "@/lib/format";
import type { Data, Medication, Profile } from "@/lib/types";
import type { Run } from "./App";

export default function MedicationTab({ profile, data, now, run, canEdit }: {
  profile: Profile; data: Data; now: Date; run: Run; canEdit: boolean;
}) {
  const [modal, setModal] = useState<"med" | "appointment" | null>(null);
  const meds = data.medications.filter((m) => m.profile_id === profile.id);
  const appointments = data.appointments.filter((a) => a.profile_id === profile.id && a.scheduled_on >= today(now));
  const day = today(now);
  const isTaken = (id: string) => data.intakes.some((i) => i.medication_id === id && i.taken_on === day);
  const overdue = meds.filter((m) => !isTaken(m.id) && isOverdue(m.dose_time, now));

  const toggle = (m: Medication) =>
    run(async () => {
      const { error } = await supabase.rpc("set_intake", { p_medication_id: m.id, p_date: today(), p_taken: !isTaken(m.id) });
      if (error) throw error;
    });

  function restock(m: Medication) {
    const answer = window.prompt(`Stock atual de ${m.name} (unidades):`, String(m.stock));
    if (answer === null) return;
    const stock = Number(answer);
    if (answer.trim() === "" || !Number.isInteger(stock) || stock < 0) return window.alert("Introduza um número inteiro (0 ou mais).");
    run(async () => {
      const { error } = await supabase.from("medications").update({ stock }).eq("id", m.id);
      if (error) throw error;
    });
  }

  function remove(table: "medications" | "appointments", id: string, label: string) {
    if (!window.confirm(`Remover "${label}"?`)) return;
    run(async () => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    });
  }

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const ok = await run(async () => {
      const { error } = modal === "med"
        ? await supabase.from("medications").insert({ profile_id: profile.id, name: f.name.trim(), dose_time: f.dose_time, stock: Number(f.stock) })
        : await supabase.from("appointments").insert({ profile_id: profile.id, title: f.title.trim(), location: f.location.trim(), scheduled_on: f.scheduled_on });
      if (error) throw error;
    });
    if (ok) setModal(null);
  }

  return (
    <section className="grid gap-6 lg:grid-cols-5 lg:items-start">
      <div className="lg:col-span-5 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight">Medicação de hoje</h2>
        <button disabled={!canEdit} onClick={() => setModal("med")} className="btn btn-primary btn-sm"><i className="fa-solid fa-plus" /> Novo medicamento</button>
      </div>

      {profile.is_elderly && overdue.length > 0 && (
        <div role="alert" className="lg:col-span-5 rounded-2xl bg-gold-tint border border-gold/60 p-4 text-sm text-gold-ink">
          <p className="text-base font-bold"><i className="fa-solid fa-bell" /> Dose por confirmar há mais de 30 min</p>
          <p className="mt-1">{overdue.map((m) => m.name).join(", ")}. Este aviso aparece apenas na aplicação: não é enviada nenhuma notificação.</p>
        </div>
      )}

      <div className="lg:col-span-3">
        {meds.length === 0 && <p className="text-[15px] text-muted">Ainda não há medicamentos. Use «Novo medicamento» para registar o primeiro.</p>}
        {/* As doses são uma sequência ao longo do dia: a linha liga-as e o círculo mostra o estado */}
        <ol>
          {meds.map((m, i) => {
            const taken = isTaken(m.id);
            const late = !taken && isOverdue(m.dose_time, now);
            const low = m.stock <= 5;
            return (
              <li key={m.id} className="relative pl-12 pb-3 last:pb-0">
                {i < meds.length - 1 && <span aria-hidden className="absolute left-[1.0625rem] top-[3.25rem] -bottom-4 w-0.5 bg-line" />}
                <span aria-hidden className={`absolute left-0 top-4 w-9 h-9 rounded-full flex items-center justify-center text-sm ${taken ? "bg-leaf text-white" : late ? "bg-gold-tint text-gold-ink border-2 border-gold" : "bg-surface text-muted border-2 border-line"}`}>
                  <i className={`fa-solid ${taken ? "fa-check" : late ? "fa-bell" : "fa-clock"}`} />
                </span>
                <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 wrap-anywhere ${taken ? "border-leaf/30 bg-leaf-tint/60" : late ? "border-gold bg-gold-tint/50" : "border-line bg-surface"}`}>
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-display text-[1.375rem] font-extrabold leading-none tabular-nums">{m.dose_time.slice(0, 5)}</p>
                    <h4 className="text-[17px] font-semibold leading-snug">{m.name}</h4>
                    <div className="flex items-center gap-1 -ml-2">
                      <button disabled={!canEdit} onClick={() => restock(m)} title="Atualizar stock"
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-sm ${low ? "bg-gold-tint text-gold-ink font-semibold border border-gold/60" : "text-muted font-medium hover:bg-wash"}`}>
                        <i className="fa-solid fa-box-open" /> {low ? `Stock baixo: ${m.stock} un.` : `Stock: ${m.stock} un.`} <i className="fa-solid fa-pen text-[10px]" />
                      </button>
                      <button disabled={!canEdit} onClick={() => remove("medications", m.id, m.name)} aria-label={`Remover ${m.name}`} title="Remover"
                        className="w-9 h-9 rounded-lg text-muted hover:text-sos hover:bg-wash"><i className="fa-solid fa-trash" /></button>
                    </div>
                  </div>
                  <button disabled={!canEdit} onClick={() => toggle(m)} aria-pressed={taken} title={taken ? "Toque para desfazer" : undefined}
                    className={`btn shrink-0 min-w-[8.5rem] ${taken ? "btn-primary" : "btn-outline"}`}>
                    <i className={`fa-solid ${taken ? "fa-check-double" : "fa-check"}`} /> {taken ? "Tomado" : "Confirmar"}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="lg:col-span-2 space-y-3">
        <div className="flex justify-between items-center gap-2">
          <h3 className="font-display text-lg font-bold tracking-tight">Exames e vacinas</h3>
          <button disabled={!canEdit} onClick={() => setModal("appointment")} className="btn btn-outline btn-sm"><i className="fa-solid fa-plus" /> Agendar</button>
        </div>
        <div className="bg-surface border border-line rounded-2xl divide-y divide-line">
          {appointments.length === 0 && <p className="p-4 text-sm text-muted">Nada agendado.</p>}
          {appointments.map((a) => (
            <div key={a.id} className="flex items-center gap-3 p-3.5">
              <div className="shrink-0 w-14 rounded-xl bg-leaf-tint text-leaf text-center py-1.5">
                <p className="font-display text-xl font-extrabold leading-none">{formatDate(a.scheduled_on, { day: "2-digit" })}</p>
                <p className="text-xs font-semibold mt-1">{formatDate(a.scheduled_on, { month: "short" }).replace(".", "")}</p>
              </div>
              <div className="min-w-0 flex-1 wrap-anywhere">
                <p className="font-semibold leading-snug">{a.title}</p>
                {a.location && <p className="text-sm text-muted">{a.location}</p>}
              </div>
              <button disabled={!canEdit} onClick={() => remove("appointments", a.id, a.title)} aria-label={`Remover ${a.title}`} title="Remover"
                className="shrink-0 w-9 h-9 rounded-lg text-muted hover:text-sos hover:bg-wash"><i className="fa-solid fa-trash" /></button>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <Modal title={modal === "med" ? "Novo medicamento" : "Agendar exame ou vacina"} onClose={() => setModal(null)}>
          <form onSubmit={add} className="space-y-3 text-sm">
            {modal === "med" ? (
              <>
                <label className="block font-semibold">Nome do fármaco<input name="name" required placeholder="ex: Amoxicilina 500mg" className="field" /></label>
                <label className="block font-semibold">Hora da toma (diária)<input name="dose_time" type="time" required defaultValue="08:00" className="field" /></label>
                <label className="block font-semibold">Unidades na caixa<input name="stock" type="number" min={0} step={1} required className="field" /></label>
              </>
            ) : (
              <>
                <label className="block font-semibold">Exame ou vacina<input name="title" required className="field" /></label>
                <label className="block font-semibold">Local<input name="location" className="field" /></label>
                <label className="block font-semibold">Data<input name="scheduled_on" type="date" min={day} required className="field" /></label>
              </>
            )}
            <div className="flex justify-end pt-2"><button disabled={!canEdit} className="btn btn-primary">Adicionar</button></div>
          </form>
        </Modal>
      )}
    </section>
  );
}
