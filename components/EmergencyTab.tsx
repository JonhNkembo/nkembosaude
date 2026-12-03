"use client";
import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { birthLabel } from "@/lib/format";
import type { Profile } from "@/lib/types";

export default function EmergencyTab({ profile: p, canEdit, onEdit }: { profile: Profile; canEdit: boolean; onEdit: () => void }) {
  const qrRef = useRef<HTMLDivElement>(null);
  const none = "Não informado";
  // Texto simples: lê-se sem internet
  const payload = [
    "NKEMBOSAUDE SOS", `Nome: ${p.name}`, `Sangue: ${p.blood_type || none}`,
    `Alergias: ${p.allergies || none}`, `Condicoes: ${p.conditions || none}`,
    `Contacto: ${p.contact_name || none}`, `Tel SOS: ${p.contact_phone || none}`,
  ].join(" | ");

  function downloadQR() {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `NkemboSaude_SOS_${p.name.replace(/\s+/g, "_")}.png`;
    link.click();
  }

  return (
    <section className="grid gap-5 lg:grid-cols-5 lg:items-start">
      <div className="lg:col-span-5 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight">Cartão de emergência</h2>
        <button onClick={onEdit} disabled={!canEdit} className="btn btn-outline btn-sm">
          <i className="fa-solid fa-pen-to-square" /> Editar cartão
        </button>
      </div>

      {/* Página de passaporte: moldura fina, carimbo do grupo sanguíneo e picotado até ao contacto */}
      <article aria-label={`Cartão de emergência de ${p.name}`} className="sos-page lg:col-span-3 wrap-anywhere">
        <div className="px-6 pt-7 pb-6 sm:px-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-display text-[1.9rem] leading-[1.05] font-extrabold tracking-tight">{p.name}</h3>
              <p className="mt-2 text-[15px] text-white/90">Nasc.: {birthLabel(p.birth_date)}</p>
            </div>
            <div role="img" aria-label={`Grupo sanguíneo ${p.blood_type || "desconhecido"}`}
              className="shrink-0 -rotate-6 w-[5.25rem] h-[5.25rem] rounded-full border-[3px] border-white flex flex-col items-center justify-center">
              <span className="text-[11px] font-semibold leading-none text-white/90">Sangue</span>
              <span className="font-display text-[2rem] font-extrabold leading-none mt-1">{p.blood_type || "?"}</span>
            </div>
          </div>

          {/* Dourado só quando há alergias registadas: é o aviso mais importante do cartão */}
          <div className={`rounded-2xl p-4 ${p.allergies ? "bg-gold text-ink" : "bg-black/20 text-white"}`}>
            <p className="flex items-center gap-2 text-sm font-bold"><i className="fa-solid fa-triangle-exclamation" /> Alergias graves</p>
            <p className="mt-1 text-lg font-bold leading-snug">{p.allergies || none}</p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white/90"><i className="fa-solid fa-notes-medical" /> Condições crónicas e notas</p>
            <p className="mt-1 text-[17px] font-medium leading-snug">{p.conditions || none}</p>
          </div>
        </div>

        <div className="sos-tear px-6 py-5 sm:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white/90">Contacto de emergência</p>
            <p className="text-lg font-bold leading-snug">{p.contact_name || none}</p>
            {p.contact_phone && <p className="text-[15px] text-white/90 tabular-nums">{p.contact_phone}</p>}
          </div>
          {p.contact_phone && (
            <a href={`tel:${p.contact_phone.replace(/\s/g, "")}`} className="btn min-h-12 px-5 bg-white text-sos-deep hover:bg-paper">
              <i className="fa-solid fa-phone" /> Ligar
            </a>
          )}
        </div>
      </article>

      <aside className="lg:col-span-2 bg-surface border border-line rounded-3xl p-5 flex flex-col min-[420px]:flex-row lg:flex-col items-center gap-5 text-center min-[420px]:text-left lg:text-center">
        <div ref={qrRef} className="shrink-0 rounded-2xl border border-line bg-white p-2.5">
          {/* Gerado em alta resolução e mostrado pequeno */}
          <QRCodeCanvas value={payload} size={512} marginSize={2} fgColor="#13231f" style={{ width: 120, height: 120 }} />
        </div>
        <div className="space-y-2">
          <h4 className="font-display text-lg font-bold tracking-tight">QR para o ecrã de bloqueio</h4>
          <p className="text-sm text-muted leading-relaxed">
            Guarde a imagem e use-a no ecrã de bloqueio. Quem a ler vê estes dados, mesmo sem internet. Gere de novo depois de editar o cartão.
          </p>
          <button onClick={downloadQR} className="btn btn-primary btn-sm">
            <i className="fa-solid fa-download" /> Guardar imagem do QR
          </button>
        </div>
      </aside>
    </section>
  );
}
