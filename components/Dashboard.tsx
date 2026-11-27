"use client";
import { useEffect, useRef, useState } from "react";
import EmergencyTab from "./EmergencyTab";
import MedicationTab from "./MedicationTab";
import ArchiveTab from "./ArchiveTab";
import AssistantTab from "./AssistantTab";
import ProfileModal from "./ProfileModal";
import SummaryModal from "./SummaryModal";
import InstallButton from "./InstallButton";
import Icon, { type IconName } from "./Icon";
import { loadDemo } from "@/lib/demo";
import { supabase } from "@/lib/supabase";
import { confirmDialog, toast, vibrate } from "@/lib/ui";
import type { Data } from "@/lib/types";
import type { Run } from "./App";

const TABS: { id: "emergencia" | "medicacao" | "arquivo" | "assistente"; label: string; icon: IconName }[] = [
  { id: "emergencia", label: "SOS Card", icon: "card" },
  { id: "medicacao", label: "Medicação", icon: "pills" },
  { id: "arquivo", label: "Arquivo", icon: "folder" },
  { id: "assistente", label: "Assistente", icon: "chat" },
];

const initials = (name: string) => name.trim().split(/\s+/).filter((_, i, a) => i === 0 || i === a.length - 1).map((w) => w[0]).join("").toUpperCase();

function greeting(d: Date) {
  const h = d.getHours();
  return h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
}

export default function Dashboard({ data, online, synced, busy, error, run, onSignOut }: {
  data: Data; online: boolean; synced: boolean; busy: boolean; error: string; run: Run; onSignOut: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState("slide-right");
  const [selected, setSelected] = useState("");
  const [modal, setModal] = useState<"edit" | "new" | "summary" | null>(null);
  const [now, setNow] = useState(() => new Date());
  const touch = useRef<{ x: number; y: number } | null>(null);
  const profile = data.profiles.find((p) => p.id === selected) ?? data.profiles[0];
  const canEdit = online && synced && !busy;
  const tab = TABS[index].id;

  function show(next: number) {
    if (next < 0 || next >= TABS.length || next === index) return;
    setDirection(next > index ? "slide-right" : "slide-left");
    setIndex(next);
    vibrate(8);
    window.scrollTo({ top: 0 });
  }

  // Atalhos do ícone instalado (ex.: /?tab=medicacao)
  useEffect(() => {
    const wanted = TABS.findIndex((t) => t.id === new URLSearchParams(window.location.search).get("tab"));
    if (wanted > 0) setIndex(wanted);
  }, []);

  // Atualiza atrasos e a mudança de dia enquanto a aplicação está aberta
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // Deslizar para os lados muda de secção
  function swipeStart(e: React.TouchEvent) {
    const target = e.target as HTMLElement;
    const ignore = !e.currentTarget.contains(target) || target.closest("input, select, textarea, [data-noswipe]");
    touch.current = ignore || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  function swipeEnd(e: React.TouchEvent) {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) show(index + (dx < 0 ? 1 : -1));
  }

  async function removeProfile() {
    if (!profile || !(await confirmDialog("Apagar perfil?", `"${profile.name}" será apagado com medicamentos, agenda e documentos. Não pode ser anulado.`, "Apagar", true))) return;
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
    if (ok) { setSelected(""); setModal(null); toast("Perfil apagado"); }
  }

  const status = !online ? "Sem internet • só leitura" : synced ? "Dados sincronizados" : "Por sincronizar";
  const holder = data.profiles[0]?.name.split(" ")[0];
  const round = "press shrink-0 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 text-xs font-bold";

  return (
    <div className="min-h-dvh lg:pl-64">
      {/* Menu flutuante no telemóvel e tablet; lateral no computador */}
      <nav aria-label="Secções" className="no-print nav-float fixed z-40 inset-x-3 sm:max-w-lg sm:mx-auto rounded-3xl bg-white/90 backdrop-blur-xl shadow-[0_10px_35px_rgb(15_23_42/0.18)] border border-white p-1.5 lg:inset-y-0 lg:left-0 lg:right-auto lg:bottom-0 lg:m-0 lg:w-64 lg:rounded-none lg:bg-slate-900 lg:border-0 lg:p-4">
        <p className="hidden lg:flex items-center gap-2 text-white text-xl font-extrabold px-2 py-4"><Icon name="pulse" className="text-sky-400" /> MediPass</p>
        <div className="relative grid grid-cols-4 lg:flex lg:flex-col lg:gap-1">
          <span aria-hidden className="nav-pill lg:hidden absolute inset-y-0 left-0 w-1/4 rounded-2xl bg-sky-100" style={{ transform: `translateX(${index * 100}%)` }} />
          {TABS.map((t, i) => (
            <button key={t.id} onClick={() => show(i)} aria-current={index === i ? "page" : undefined}
              className={`relative flex flex-col lg:flex-row items-center gap-1 lg:gap-3 py-2.5 lg:py-3 lg:px-4 rounded-2xl text-[11px] lg:text-sm font-bold ${index === i ? "text-sky-700 lg:text-white lg:bg-sky-600" : "text-slate-500 lg:text-slate-300 lg:hover:bg-slate-800"}`}>
              <Icon name={t.icon} className={`text-lg ${index === i ? "pop" : ""}`} /><span>{t.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <header className="no-print hero safe-top text-white pb-5 rounded-b-[2rem] lg:rounded-none shadow-lg shadow-slate-900/20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-sky-200 truncate">{greeting(now)}{holder ? `, ${holder}` : ""}</p>
              <h1 className="text-2xl font-extrabold leading-tight">MediPass</h1>
            </div>
            <div className="flex gap-2">
              {profile && <button onClick={() => setModal("summary")} aria-label="Resumo médico" title="Resumo médico" className={`${round} w-10 sm:w-auto sm:px-4`}><Icon name="report" className="text-base" /><span className="hidden sm:inline">Resumo</span></button>}
              <button onClick={onSignOut} aria-label="Sair" title="Sair" className={`${round} w-10`}><Icon name="exit" className="text-base" /></button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${online && synced ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/15 text-amber-300"}`}>
              <span className={`w-1.5 h-1.5 rounded-full bg-current ${busy ? "animate-ping" : ""}`} /> {status}
            </span>
            <InstallButton className="press inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-3 py-1 text-[11px] font-bold" />
          </div>

          {profile && (
            <div data-noswipe className="no-scrollbar flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              {data.profiles.map((p) => (
                <button key={p.id} onClick={() => { setSelected(p.id); vibrate(8); }} aria-pressed={p.id === profile.id}
                  className={`press shrink-0 flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-left ${p.id === profile.id ? "bg-white text-slate-900 shadow-lg" : "bg-white/10 text-white"}`}>
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold ${p.id === profile.id ? "bg-sky-600 text-white" : "bg-white/15"}`}>{initials(p.name)}</span>
                  <span className="leading-tight">
                    <span className="block text-xs font-bold">{p.name.split(" ")[0]}</span>
                    <span className="block text-[10px] opacity-70 max-w-32 truncate">{p.relation}</span>
                  </span>
                </button>
              ))}
              <button disabled={!canEdit} onClick={() => setModal("new")} className="press shrink-0 flex items-center gap-2 rounded-full border border-dashed border-white/40 px-4 text-xs font-bold"><Icon name="plus" /> Perfil</button>
            </div>
          )}
        </div>
      </header>

      <main onTouchStart={swipeStart} onTouchEnd={swipeEnd} className="max-w-5xl mx-auto p-4 sm:p-6 pb-32 lg:pb-8 min-h-[60dvh] overflow-x-clip">
        {!profile ? (
          !synced && online && !error ? (
            <div role="status" aria-label="A carregar" className="space-y-3"><div className="skeleton h-56 rounded-3xl" /><div className="skeleton h-24 rounded-3xl" /></div>
          ) : (
            <div className="stagger max-w-sm mx-auto text-center space-y-3 py-8">
              <span className="mx-auto w-20 h-20 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-3xl"><Icon name="users" /></span>
              <p className="text-sm text-slate-600">{synced ? "Ainda não há perfis." : "Sem dados locais."}</p>
              <button disabled={!canEdit} onClick={() => setModal("new")} className="press block w-full bg-sky-600 text-white py-3.5 rounded-2xl text-sm font-bold shadow-lg shadow-sky-600/25">Criar o meu perfil</button>
              <button disabled={!canEdit} onClick={() => run(loadDemo)} className="press block w-full bg-white py-3.5 rounded-2xl text-sm font-bold shadow-sm">Carregar dados de exemplo (fictícios)</button>
            </div>
          )
        ) : (
          // A key repõe o estado das abas e reinicia a animação
          <div key={`${profile.id}-${tab}`} className={direction}>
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
          onSaved={(id) => { setSelected(id); setModal(null); toast("Perfil guardado"); }} onDelete={removeProfile} />
      )}

      {/* Acima dos modais, para o erro nunca ficar escondido */}
      {error && <p role="alert" className="toast no-print fixed z-[60] top-3 inset-x-3 sm:left-auto sm:max-w-md bg-red-50 border border-red-300 text-red-800 text-sm rounded-2xl p-3 shadow-lg">{error}</p>}
    </div>
  );
}
