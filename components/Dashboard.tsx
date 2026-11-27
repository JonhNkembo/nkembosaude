"use client";
import { useEffect, useState } from "react";
import EmergencyTab from "./EmergencyTab";
import MedicationTab from "./MedicationTab";
import ArchiveTab from "./ArchiveTab";
import AssistantTab from "./AssistantTab";
import ProfileModal from "./ProfileModal";
import SummaryModal from "./SummaryModal";
import InstallButton from "./InstallButton";
import { supabase } from "@/lib/supabase";
import { loadDemo } from "@/lib/demo";
import type { Data } from "@/lib/types";
import type { Run } from "./App";

const TABS = [
  ["emergencia", "SOS Card", "fa-id-card-clip"],
  ["medicacao", "Medicação", "fa-pills"],
  ["arquivo", "Arquivo", "fa-folder-open"],
  ["assistente", "Assistente", "fa-comment-medical"],
] as const;

export default function Dashboard({ data, online, synced, busy, error, run, onSignOut }: {
  data: Data; online: boolean; synced: boolean; busy: boolean; error: string; run: Run; onSignOut: () => void;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("emergencia");
  const [selected, setSelected] = useState("");
  const [modal, setModal] = useState<"edit" | "new" | "summary" | null>(null);
  const [now, setNow] = useState(() => new Date());
  const profile = data.profiles.find((p) => p.id === selected) ?? data.profiles[0];
  const canEdit = online && synced && !busy;

  // Atualiza atrasos e a mudança de dia enquanto a aplicação está aberta
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const status = !online ? "Sem internet • cópia local (só leitura)"
    : synced ? "Dados sincronizados"
    : "Por sincronizar • cópia local";
  const action = "text-xs bg-slate-800 lg:bg-white border border-slate-700 lg:border-slate-300 px-3 py-2 rounded-lg font-semibold";

  async function removeProfile() {
    if (!profile || !window.confirm(`Apagar o perfil "${profile.name}" com medicamentos, agenda e documentos? Não pode ser anulado.`)) return;
    const ok = await run(async () => {
      // Primeiro os ficheiros: apagar o perfil não os remove do Storage
      const paths = data.documents.filter((d) => d.profile_id === profile.id).map((d) => d.storage_path);
      if (paths.length) {
        const stored = await supabase.storage.from("clinical-documents").remove(paths);
        if (stored.error) throw stored.error;
      }
      const { error } = await supabase.from("profiles").delete().eq("id", profile.id);
      if (error) throw error;
    });
    if (ok) { setSelected(""); setModal(null); }
  }

  const navButton = (id: (typeof TABS)[number][0], label: string, icon: string) => (
    <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}
      className={`flex flex-col lg:flex-row items-center gap-1 lg:gap-3 py-3 lg:px-4 lg:rounded-xl text-[11px] lg:text-sm font-semibold ${tab === id ? "text-sky-600 bg-sky-50 lg:bg-sky-600 lg:text-white" : "text-slate-500 lg:text-slate-300 lg:hover:bg-slate-800"}`}>
      <i className={`fa-solid ${icon} text-base lg:w-5`} /><span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-dvh lg:pl-64">
      {/* Navegação: em baixo no telemóvel e tablet, lateral no computador */}
      <nav aria-label="Secções" className="no-print safe-nav fixed z-40 bottom-0 inset-x-0 grid grid-cols-4 bg-white border-t border-slate-200 lg:top-0 lg:right-auto lg:w-64 lg:flex lg:flex-col lg:gap-1 lg:bg-slate-900 lg:border-0 lg:p-4">
        <p className="hidden lg:block text-white text-xl font-extrabold px-2 py-4"><i className="fa-solid fa-heart-pulse text-sky-400 mr-2" />MediPass</p>
        {TABS.map(([id, label, icon]) => navButton(id, label, icon))}
      </nav>

      <header className="no-print safe-top bg-slate-900 text-white pb-4 lg:bg-white lg:text-slate-800 lg:border-b lg:border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-extrabold leading-none">MediPass</h1>
              <span className={`text-[11px] font-medium flex items-center gap-1 mt-1 ${online && synced ? "text-emerald-400 lg:text-emerald-700" : "text-amber-400 lg:text-amber-700"}`}><i className="fa-solid fa-circle text-[7px]" /> {status}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <InstallButton className={`${action} flex items-center gap-1.5`} />
              {profile && <button onClick={() => setModal("summary")} className={action}><i className="fa-solid fa-file-medical text-sky-500" /> Resumo</button>}
              <button onClick={onSignOut} className={action}><i className="fa-solid fa-right-from-bracket" /> Sair</button>
            </div>
          </div>
          {profile && (
            <div className="flex items-center gap-2 sm:max-w-md">
              <select aria-label="Perfil ativo" value={profile.id} onChange={(e) => setSelected(e.target.value)} className="flex-1 min-w-0 bg-slate-800 lg:bg-white text-sm font-semibold px-3 py-2 rounded-xl border border-slate-600 lg:border-slate-300">
                {data.profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.relation})</option>)}
              </select>
              <button disabled={!canEdit} onClick={() => setModal("new")} className={action}>+ Perfil</button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 sm:p-6 pb-28 lg:pb-8 space-y-5">
        {!profile ? (
          <div className="max-w-sm mx-auto text-center space-y-3 py-10">
            <p className="text-sm text-slate-600">{synced ? "Ainda não há perfis." : online ? "A carregar..." : "Sem dados locais."}</p>
            <button disabled={!canEdit} onClick={() => setModal("new")} className="block w-full bg-sky-600 text-white py-3 rounded-xl text-sm font-bold">Criar o meu perfil</button>
            <button disabled={!canEdit} onClick={() => run(loadDemo)} className="block w-full border border-slate-300 bg-white py-3 rounded-xl text-sm font-semibold">Carregar dados de exemplo (fictícios)</button>
          </div>
        ) : (
          // A key repõe o estado das abas ao trocar de perfil
          <div key={profile.id}>
            {tab === "emergencia" && <EmergencyTab profile={profile} canEdit={canEdit} onEdit={() => setModal("edit")} />}
            {tab === "medicacao" && <MedicationTab profile={profile} data={data} now={now} run={run} canEdit={canEdit} />}
            {tab === "arquivo" && <ArchiveTab profile={profile} documents={data.documents} run={run} canEdit={canEdit} />}
            {tab === "assistente" && <AssistantTab />}
          </div>
        )}
      </main>

      {modal === "summary" && profile && <SummaryModal profile={profile} data={data} onClose={() => setModal(null)} />}
      {(modal === "new" || (modal === "edit" && profile)) && (
        <ProfileModal profile={modal === "edit" ? profile : null} run={run} busy={!canEdit} onClose={() => setModal(null)}
          onSaved={(id) => { setSelected(id); setModal(null); }} onDelete={removeProfile} />
      )}

      {/* Acima dos modais, para o erro nunca ficar escondido */}
      {error && <p role="alert" className="no-print fixed z-[60] top-3 inset-x-3 sm:left-auto sm:max-w-md bg-red-50 border border-red-300 text-red-800 text-sm rounded-xl p-3 shadow-lg">{error}</p>}
    </div>
  );
}
