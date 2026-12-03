"use client";
import { useState } from "react";
import Modal from "./Modal";
import { supabase } from "@/lib/supabase";
import { formatDate, today } from "@/lib/format";
import type { Doc, DocType, Profile } from "@/lib/types";
import type { Run } from "./App";

const BUCKET = "clinical-documents";

export default function ArchiveTab({ profile, documents, run, canEdit }: {
  profile: Profile; documents: Doc[]; run: Run; canEdit: boolean;
}) {
  const [filter, setFilter] = useState<"Todos" | DocType>("Todos");
  const [file, setFile] = useState<File | null>(null);
  const docs = documents.filter((d) => d.profile_id === profile.id && (filter === "Todos" || d.type === filter));

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const ok = await run(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Sessão expirada. Inicie sessão novamente.");
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
      const path = `${session.user.id}/${profile.id}/${crypto.randomUUID()}.${ext}`;
      const stored = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
      if (stored.error) throw stored.error;
      const { error } = await supabase.from("documents").insert({
        profile_id: profile.id, title: f.title.trim(), type: f.type,
        doctor: f.doctor.trim(), doc_date: f.doc_date, storage_path: path,
      });
      if (error) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw error;
      }
    });
    if (ok) setFile(null);
  }

  async function open(doc: Doc) {
    // A janela abre já no clique para não ser bloqueada pelo browser
    const win = window.open("", "_blank");
    const ok = await run(async () => {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(doc.storage_path, 60);
      if (error) throw error;
      if (win) { win.opener = null; win.location.href = data.signedUrl; }
      else window.location.href = data.signedUrl;
    });
    if (!ok) win?.close();
  }

  function remove(doc: Doc) {
    if (!window.confirm(`Apagar "${doc.title}" definitivamente?`)) return;
    run(async () => {
      const stored = await supabase.storage.from(BUCKET).remove([doc.storage_path]);
      if (stored.error) throw stored.error;
      const { error } = await supabase.from("documents").delete().eq("id", doc.id);
      if (error) throw error;
    });
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight">Arquivo</h2>
        <label className={`btn btn-primary btn-sm cursor-pointer ${canEdit ? "" : "opacity-50 pointer-events-none"}`}>
          <i className="fa-solid fa-camera" /> Adicionar documento
          <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" disabled={!canEdit} className="sr-only"
            onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
        </label>
      </div>

      <div role="group" aria-label="Filtrar por tipo" className="inline-flex gap-1 rounded-xl bg-wash p-1 text-sm">
        {([["Todos", "Todos"], ["Receita", "Receitas"], ["Exame", "Exames"]] as const).map(([value, label]) => (
          <button key={value} onClick={() => setFilter(value)} aria-pressed={filter === value}
            className={`px-4 py-2 rounded-lg font-semibold ${filter === value ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>{label}</button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {docs.length === 0 && (
          <p className="text-[15px] text-muted md:col-span-2">
            {filter === "Todos" ? "Ainda não há documentos. Adicione receitas e exames para os ter sempre à mão." : "Não há documentos deste tipo."}
          </p>
        )}
        {docs.map((d) => (
          <div key={d.id} className="bg-surface border border-line rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <button disabled={!canEdit} onClick={() => open(d)} title="Abrir documento" className="flex items-center gap-3.5 text-left min-w-0 flex-1 wrap-anywhere">
              <span className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-lg ${d.type === "Receita" ? "bg-gold-tint text-gold-ink" : "bg-leaf-tint text-leaf"}`}>
                <i className={`fa-solid ${d.type === "Receita" ? "fa-file-prescription" : "fa-file-waveform"}`} />
              </span>
              <span className="min-w-0">
                <span className="block text-[16px] font-semibold leading-snug">{d.title}</span>
                <span className="block text-sm text-muted">{d.doctor ? `${d.doctor}, ` : ""}{formatDate(d.doc_date)}</span>
                <span className="block text-xs font-semibold text-muted mt-0.5">{d.type}</span>
              </span>
            </button>
            <button disabled={!canEdit} onClick={() => remove(d)} aria-label={`Apagar ${d.title}`} title="Apagar"
              className="shrink-0 w-10 h-10 rounded-lg text-muted hover:text-sos hover:bg-wash"><i className="fa-solid fa-trash" /></button>
          </div>
        ))}
      </div>

      {file && (
        <Modal title="Guardar documento" onClose={() => setFile(null)}>
          <form onSubmit={upload} className="space-y-3 text-sm">
            <label className="block font-semibold">Título<input name="title" required defaultValue={file.name.replace(/\.[^.]+$/, "")} className="field" /></label>
            <label className="block font-semibold">Tipo<select name="type" className="field"><option value="Receita">Receita</option><option value="Exame">Exame</option></select></label>
            <label className="block font-semibold">Médico ou laboratório<input name="doctor" className="field" /></label>
            <label className="block font-semibold">Data do documento<input name="doc_date" type="date" required defaultValue={today()} className="field" /></label>
            <div className="flex justify-end pt-2"><button disabled={!canEdit} className="btn btn-primary">Enviar documento</button></div>
          </form>
        </Modal>
      )}
    </section>
  );
}
