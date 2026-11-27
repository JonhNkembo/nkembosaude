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
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Arquivo Digital</h2>
        <label className={`text-xs bg-sky-600 text-white px-3 py-1.5 rounded-lg font-semibold cursor-pointer hover:bg-sky-700 ${canEdit ? "" : "opacity-50 pointer-events-none"}`}>
          <i className="fa-solid fa-camera" /> Digitalizar / Upload
          <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" disabled={!canEdit} className="hidden"
            onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
        </label>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
        {([["Todos", "Todos"], ["Receita", "Receitas"], ["Exame", "Exames Lab."]] as const).map(([value, label]) => (
          <button key={value} onClick={() => setFilter(value)} className={`px-3 py-1 rounded-full font-semibold ${filter === value ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>{label}</button>
        ))}
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
        {docs.length === 0 && <p className="text-xs text-slate-500">Sem documentos.</p>}
        {docs.map((d) => (
          <div key={d.id} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2 text-xs shadow-sm">
            <button disabled={!canEdit} onClick={() => open(d)} className="flex items-center gap-3 text-left min-w-0 wrap-anywhere">
              <span className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-base ${d.type === "Receita" ? "bg-amber-100 text-amber-700" : "bg-sky-100 text-sky-700"}`}>
                <i className={`fa-solid ${d.type === "Receita" ? "fa-file-prescription" : "fa-file-waveform"}`} />
              </span>
              <span>
                <span className="block font-bold text-slate-800">{d.title}</span>
                <span className="block text-slate-500">{d.doctor ? `${d.doctor} • ` : ""}{formatDate(d.doc_date)}</span>
              </span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">{d.type}</span>
              <button disabled={!canEdit} onClick={() => remove(d)} aria-label={`Apagar ${d.title}`} className="text-slate-400 hover:text-red-600"><i className="fa-solid fa-trash" /></button>
            </div>
          </div>
        ))}
      </div>

      {file && (
        <Modal title="Guardar Documento" onClose={() => setFile(null)}>
          <form onSubmit={upload} className="space-y-2 text-xs">
            <label className="block font-semibold">Título<input name="title" required defaultValue={file.name.replace(/\.[^.]+$/, "")} className="field" /></label>
            <label className="block font-semibold">Tipo<select name="type" className="field"><option value="Receita">Receita</option><option value="Exame">Exame</option></select></label>
            <label className="block font-semibold">Médico ou laboratório<input name="doctor" className="field" /></label>
            <label className="block font-semibold">Data do documento<input name="doc_date" type="date" required defaultValue={today()} className="field" /></label>
            <div className="flex justify-end pt-2"><button disabled={!canEdit} className="px-4 py-1.5 bg-sky-600 text-white rounded-lg font-bold">Enviar</button></div>
          </form>
        </Modal>
      )}
    </section>
  );
}
