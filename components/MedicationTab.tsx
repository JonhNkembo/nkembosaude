"use client";
import { useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { confirmDialog, numberDialog, toast, vibrate } from "@/lib/ui";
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

  const done = meds.filter((m) => isTaken(m.id)).length;
  const ratio = meds.length ? done / meds.length : 0;

  async function toggle(m: Medication) {
    const taking = !isTaken(m.id);
    const ok = await run(async () => {
      const { error } = await supabase.rpc("set_intake", { p_medication_id: m.id, p_date: today(), p_taken: taking });
      if (error) throw error;
    });
    if (!ok) return;
    vibrate(taking ? [15, 60, 25] : 10);
    toast(taking ? "Dose confirmada" : "Confirmação anulada");
  }

  async function restock(m: Medication) {
    const stock = await numberDialog("Atualizar stock", `Quantas unidades tem de ${m.name}?`, m.stock);
    if (stock === null || !Number.isInteger(stock) || stock < 0) return;
    const ok = await run(async () => {
      const { error } = await supabase.from("medications").update({ stock }).eq("id", m.id);
      if (error) throw error;
    });
    if (ok) toast("Stock atualizado");
  }

  async function remove(table: "medications" | "appointments", id: string, label: string) {
    if (!(await confirmDialog("Remover?", `"${label}" será removido.`, "Remover", true))) return;
    const ok = await run(async () => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    });
    if (ok) toast("Removido");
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
    if (ok) { setModal(null); toast("Adicionado"); }
  }

  return (
    <section className="stagger grid gap-4 lg:grid-cols-5 lg:items-start">
      <div className="lg:col-span-5 flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Tratamentos e stock</h2>
        <button disabled={!canEdit} onClick={() => setModal("med")} className="press shrink-0 text-xs bg-sky-600 text-white px-4 py-2.5 rounded-full font-bold shadow-lg shadow-sky-600/25">+ Novo fármaco</button>
      </div>

      {profile.is_elderly && overdue.length > 0 && (
        <div role="alert" className="lg:col-span-5 bg-amber-50 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs text-amber-900">
          <p className="font-bold"><Icon name="bell" className="text-amber-600" /> Dose por confirmar há mais de 30 min</p>
          <p className="mt-0.5">{overdue.map((m) => m.name).join(", ")}. Este aviso aparece apenas na aplicação: não é enviada nenhuma notificação.</p>
        </div>
      )}

      {meds.length > 0 && (
        <div className="lg:col-span-5 hero text-white rounded-3xl p-4 flex items-center gap-4 shadow-lg shadow-slate-900/20">
          <div className="relative w-20 h-20 shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgb(255 255 255 / .15)" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke={ratio === 1 ? "#34d399" : "#38bdf8"} strokeWidth="3.5" strokeLinecap={ratio ? "round" : "butt"} pathLength={100} strokeDasharray="100" strokeDashoffset={100 - ratio * 100} className="progress" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold">{done}/{meds.length}</span>
          </div>
          <div>
            <p className="font-extrabold">{ratio === 1 ? "Tudo confirmado hoje!" : "Doses de hoje"}</p>
            <p className="text-xs text-sky-200 mt-0.5">{ratio === 1 ? "Todas as doses de hoje foram registadas." : `Falta confirmar ${meds.length - done}.`}</p>
          </div>
        </div>
      )}

      <div className="stagger lg:col-span-3 space-y-3">
        {meds.length === 0 && <p className="text-xs text-slate-500">Sem medicamentos registados.</p>}
        {meds.map((m) => {
          const taken = isTaken(m.id);
          const low = m.stock <= 5;
          return (
            <div key={m.id} className={`border rounded-3xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-2 wrap-anywhere ${taken ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-white"}`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-xs font-extrabold bg-slate-900 text-white px-2 py-0.5 rounded">{m.dose_time.slice(0, 5)}</span>
                  <h4 className="text-sm font-bold text-slate-800">{m.name}</h4>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button disabled={!canEdit} onClick={() => restock(m)} className={low ? "text-red-600 font-bold" : "text-slate-500"}>
                    <Icon name="box" className="mr-1" /> Stock: {m.stock} un. {low ? "(Repor!)" : ""} <Icon name="pen" className="ml-1 text-[9px]" />
                  </button>
                  <button disabled={!canEdit} onClick={() => remove("medications", m.id, m.name)} aria-label={`Remover ${m.name}`} className="text-slate-400 hover:text-red-600"><Icon name="trash" /></button>
                </div>
              </div>
              <button disabled={!canEdit} onClick={() => toggle(m)} className={`press shrink-0 px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${taken ? "bg-emerald-600 text-white" : "bg-slate-100 hover:bg-sky-600 hover:text-white text-slate-700 border border-slate-300"}`}>
                <Icon key={String(taken)} name={taken ? "checkDouble" : "check"} className="pop" /> {taken ? "Tomado" : "Confirmar"}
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
        <div className="bg-white shadow-sm rounded-3xl p-4 text-xs divide-y divide-sky-200/60">
          {appointments.length === 0 && <p className="text-slate-500">Nada agendado.</p>}
          {appointments.map((a) => (
            <div key={a.id} className="flex justify-between items-center gap-2 py-2 first:pt-0 last:pb-0">
              <div>
                <p className="font-bold text-slate-800">{a.title}</p>
                <p className="text-slate-500">{a.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-sky-600 text-white font-bold px-2.5 py-1 rounded-lg">{formatDate(a.scheduled_on, { day: "2-digit", month: "short" })}</span>
                <button disabled={!canEdit} onClick={() => remove("appointments", a.id, a.title)} aria-label={`Remover ${a.title}`} className="text-slate-400 hover:text-red-600"><Icon name="trash" /></button>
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
