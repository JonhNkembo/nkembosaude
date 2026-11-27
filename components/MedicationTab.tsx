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
    <section className="grid gap-4 lg:grid-cols-5 lg:items-start">
      <div className="lg:col-span-5 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Tratamentos & Stock</h2>
        <button disabled={!canEdit} onClick={() => setModal("med")} className="text-xs bg-sky-600 text-white px-3 py-1.5 rounded-lg font-semibold hover:bg-sky-700">+ Novo Fármaco</button>
      </div>

      {profile.is_elderly && overdue.length > 0 && (
        <div role="alert" className="lg:col-span-5 bg-amber-50 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs text-amber-900">
          <p className="font-bold"><i className="fa-solid fa-bell text-amber-600" /> Dose por confirmar há mais de 30 min</p>
          <p className="mt-0.5">{overdue.map((m) => m.name).join(", ")}. Este aviso aparece apenas na aplicação: não é enviada nenhuma notificação.</p>
        </div>
      )}

      <div className="lg:col-span-3 space-y-3">
        {meds.length === 0 && <p className="text-xs text-slate-500">Sem medicamentos registados.</p>}
        {meds.map((m) => {
          const taken = isTaken(m.id);
          const low = m.stock <= 5;
          return (
            <div key={m.id} className={`border rounded-xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2 wrap-anywhere ${taken ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-white"}`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-xs font-extrabold bg-slate-900 text-white px-2 py-0.5 rounded">{m.dose_time.slice(0, 5)}</span>
                  <h4 className="text-sm font-bold text-slate-800">{m.name}</h4>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button disabled={!canEdit} onClick={() => restock(m)} className={low ? "text-red-600 font-bold" : "text-slate-500"}>
                    <i className="fa-solid fa-box-open" /> Stock: {m.stock} un. {low ? "(Repor!)" : ""} <i className="fa-solid fa-pen text-[9px]" />
                  </button>
                  <button disabled={!canEdit} onClick={() => remove("medications", m.id, m.name)} aria-label={`Remover ${m.name}`} className="text-slate-400 hover:text-red-600"><i className="fa-solid fa-trash" /></button>
                </div>
              </div>
              <button disabled={!canEdit} onClick={() => toggle(m)} className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${taken ? "bg-emerald-600 text-white" : "bg-slate-100 hover:bg-sky-600 hover:text-white text-slate-700 border border-slate-300"}`}>
                <i className={`fa-solid ${taken ? "fa-check-double" : "fa-check"}`} /> {taken ? "Tomado" : "Confirmar"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="lg:col-span-2">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Exames & Vacinas Agendados</h3>
          <button disabled={!canEdit} onClick={() => setModal("appointment")} className="text-xs font-semibold text-sky-600">+ Agendar</button>
        </div>
        <div className="bg-sky-50 border border-sky-100 rounded-xl p-3.5 text-xs divide-y divide-sky-200/60">
          {appointments.length === 0 && <p className="text-slate-500">Nada agendado.</p>}
          {appointments.map((a) => (
            <div key={a.id} className="flex justify-between items-center gap-2 py-2 first:pt-0 last:pb-0">
              <div>
                <p className="font-bold text-slate-800">{a.title}</p>
                <p className="text-slate-500">{a.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-sky-600 text-white font-bold px-2.5 py-1 rounded-lg">{formatDate(a.scheduled_on, { day: "2-digit", month: "short" })}</span>
                <button disabled={!canEdit} onClick={() => remove("appointments", a.id, a.title)} aria-label={`Remover ${a.title}`} className="text-slate-400 hover:text-red-600"><i className="fa-solid fa-trash" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <Modal title={modal === "med" ? "Novo Medicamento" : "Agendar Exame ou Vacina"} onClose={() => setModal(null)}>
          <form onSubmit={add} className="space-y-2 text-xs">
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
            <div className="flex justify-end pt-2"><button disabled={!canEdit} className="px-4 py-1.5 bg-sky-600 text-white rounded-lg font-bold">Adicionar</button></div>
          </form>
        </Modal>
      )}
    </section>
  );
}
