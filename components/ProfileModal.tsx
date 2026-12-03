"use client";
import Modal from "./Modal";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import type { Run } from "./App";

export default function ProfileModal({ profile, run, busy, onClose, onSaved, onDelete }: {
  profile: Profile | null; run: Run; busy: boolean; onClose: () => void; onSaved: (id: string) => void; onDelete: () => void;
}) {
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim();
    const values = {
      name: text("name"), relation: text("relation"), birth_date: text("birth_date") || null,
      blood_type: text("blood_type"), allergies: text("allergies"), conditions: text("conditions"),
      contact_name: text("contact_name"), contact_phone: text("contact_phone"),
      is_elderly: f.get("is_elderly") === "on",
    };
    let id = profile?.id ?? "";
    const ok = await run(async () => {
      const query = profile
        ? supabase.from("profiles").update(values).eq("id", profile.id)
        : supabase.from("profiles").insert(values);
      const { data, error } = await query.select("id").single();
      if (error) throw error;
      id = data.id;
    });
    if (ok) onSaved(id);
  }

  const input = (name: keyof Profile, label: string, type = "text", required = false) => (
    <label className="block font-semibold">{label}
      <input name={name} type={type} required={required} defaultValue={String(profile?.[name] ?? "")} className="field" />
    </label>
  );

  return (
    <Modal title={profile ? "Atualizar dados do cartão" : "Novo perfil"} onClose={onClose}>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3 text-sm">
        {input("name", "Nome completo", "text", true)}
        {input("relation", "Relação (Titular, Mãe, Filho...)", "text", true)}
        {input("birth_date", "Data de nascimento", "date")}
        <label className="block font-semibold">Tipo sanguíneo
          <select name="blood_type" defaultValue={profile?.blood_type ?? ""} className="field">
            <option value="">Desconhecido</option>
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        {input("allergies", "Alergias graves")}
        {input("conditions", "Condições crónicas e notas")}
        {input("contact_name", "Contacto de Emergência (nome)")}
        {input("contact_phone", "Telefone de Emergência", "tel")}
        <label className="sm:col-span-2 flex items-center gap-2 font-semibold">
          <input name="is_elderly" type="checkbox" defaultChecked={profile?.is_elderly} className="w-5 h-5 accent-leaf" /> Idoso (avisos de doses em atraso)
        </label>
        <div className="sm:col-span-2 flex flex-wrap justify-end gap-2 pt-2">
          {profile && <button type="button" disabled={busy} onClick={onDelete} className="mr-auto text-sos font-semibold py-2 hover:underline">Apagar perfil</button>}
          <button type="button" onClick={onClose} className="btn btn-outline">Cancelar</button>
          <button disabled={busy} className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </Modal>
  );
}
