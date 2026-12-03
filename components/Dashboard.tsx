"use client";
import { useEffect, useState } from "react";
import EmergencyTab from "./EmergencyTab";
import MedicationTab from "./MedicationTab";
import ArchiveTab from "./ArchiveTab";
import AssistantTab from "./AssistantTab";
import ProfileModal from "./ProfileModal";
import SummaryModal from "./SummaryModal";
import InstallButton from "./InstallButton";
import Logo from "./Logo";
import { supabase } from "@/lib/supabase";
import { loadDemo } from "@/lib/demo";
import { initials } from "@/lib/format";
import type { Data } from "@/lib/types";
import type { Run } from "./App";

const TABS = [
  ["emergencia", "Cartão SOS", "fa-id-card-clip"],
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

  const status = !online ? "Sem internet, cópia local (só leitura)"
    : synced ? "Dados sincronizados"
    : "Por sincronizar, cópia local";
  // No telemóvel o cabeçalho é escuro; no computador é claro
  const iconAction = "icon-btn bg-white/10 text-white border-white/15 hover:bg-white/20 lg:bg-surface lg:text-ink lg:border-line lg:hover:bg-wash";
  const textAction = "btn btn-sm bg-white/10 text-white border border-white/15 hover:bg-white/20 lg:bg-surface lg:text-ink lg:border-line lg:hover:bg-wash";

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
      className={`relative flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-1 lg:gap-3 py-2.5 lg:px-4 lg:py-3 lg:rounded-xl text-xs lg:text-[15px] font-semibold ${tab === id ? "text-leaf lg:bg-white lg:text-forest" : "text-muted lg:text-white/75 lg:hover:bg-forest-soft lg:hover:text-white"}`}>
      {/* Barra no topo do separador ativo (só no telemóvel) */}
      {tab === id && <span aria-hidden className="lg:hidden absolute top-0 inset-x-5 h-[3px] rounded-b-full bg-leaf" />}
      <i className={`fa-solid ${icon} text-lg lg:w-5 lg:text-center`} /><span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-dvh lg:pl-64">
      {/* Navegação: em baixo no telemóvel e tablet, lateral no computador */}
      <nav aria-label="Secções" className="dark-from-lg no-print safe-nav fixed z-40 bottom-0 inset-x-0 grid grid-cols-4 bg-surface border-t border-line lg:top-0 lg:right-auto lg:w-64 lg:flex lg:flex-col lg:gap-1.5 lg:bg-forest lg:border-0 lg:p-4">
        <div className="hidden lg:block px-2 pt-3 pb-6"><Logo tone="light" size={34} /></div>
        {TABS.map(([id, label, icon]) => navButton(id, label, icon))}
      </nav>

      <header className="dark-below-lg no-print safe-top bg-forest text-white pb-3 lg:bg-transparent lg:text-ink lg:border-b lg:border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <Logo tone="light" size={30} className="lg:hidden" />
              <p className={`flex items-center gap-1.5 text-[13px] font-medium mt-1.5 lg:mt-0 ${online && synced ? "text-emerald-300 lg:text-leaf" : "text-amber-300 lg:text-gold-ink"}`}>
                <i className="fa-solid fa-circle text-[7px]" /> {status}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <InstallButton compact className={iconAction} />
              {profile && <button onClick={() => setModal("summary")} className={textAction}><i className="fa-solid fa-file-medical" /> Resumo</button>}
              <button onClick={onSignOut} aria-label="Sair" title="Sair" className={iconAction}><i className="fa-solid fa-right-from-bracket" /></button>
            </div>
          </div>
          {profile && (
            <div role="group" aria-label="Perfil ativo" className="flex items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
              {data.profiles.map((p) => {
                const active = p.id === profile.id;
                return (
                  <button key={p.id} onClick={() => setSelected(p.id)} aria-pressed={active} title={p.name}
                    className={`shrink-0 flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full border text-left ${active
                      ? "bg-white text-forest border-white lg:bg-leaf lg:text-white lg:border-leaf"
                      : "bg-white/10 text-white border-white/15 hover:bg-white/20 lg:bg-surface lg:text-ink lg:border-line lg:hover:bg-wash"}`}>
                    <span aria-hidden className={`w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm ${active ? "bg-forest text-white lg:bg-white/20" : "bg-white/15 lg:bg-wash"}`}>{initials(p.name)}</span>
                    <span className="leading-tight">
                      <span className="block font-semibold text-[15px] max-w-[10rem] truncate">{p.name}</span>
                      <span className={`block text-xs ${active ? "text-forest/70 lg:text-white/80" : "text-white/70 lg:text-muted"}`}>{p.relation}</span>
                    </span>
                  </button>
                );
              })}
              <button disabled={!canEdit} onClick={() => setModal("new")}
                className="shrink-0 flex items-center gap-2 h-12 px-4 rounded-full border border-dashed border-white/40 text-white text-[15px] font-semibold hover:bg-white/10 lg:border-muted/50 lg:text-ink lg:hover:bg-wash">
                <i className="fa-solid fa-plus text-xs" /> Novo perfil
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pt-7 lg:pb-10 space-y-5">
        {!profile ? (
          <div className="max-w-sm mx-auto text-center space-y-4 py-10">
            <p className="font-display text-2xl font-bold tracking-tight">{synced ? "Ainda não há perfis." : online ? "A carregar..." : "Sem dados locais."}</p>
            {synced && <p className="text-[15px] text-muted">Um perfil guarda o cartão de emergência, a medicação e os documentos de uma pessoa.</p>}
            <button disabled={!canEdit} onClick={() => setModal("new")} className="btn btn-primary w-full">Criar o meu perfil</button>
            <button disabled={!canEdit} onClick={() => run(loadDemo)} className="btn btn-outline w-full">Carregar dados de exemplo (fictícios)</button>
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
      {error && <p role="alert" className="no-print fixed z-[60] top-3 inset-x-3 sm:left-auto sm:max-w-md bg-[#fdecea] border border-[#f1b3ae] text-sos-deep text-sm font-medium rounded-xl p-3.5 shadow-lg">{error}</p>}
    </div>
  );
}
