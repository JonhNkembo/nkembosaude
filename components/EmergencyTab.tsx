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
    "MEDIPASS SOS", `Nome: ${p.name}`, `Sangue: ${p.blood_type || none}`,
    `Alergias: ${p.allergies || none}`, `Condicoes: ${p.conditions || none}`,
    `Contacto: ${p.contact_name || none}`, `Tel SOS: ${p.contact_phone || none}`,
  ].join(" | ");

  function downloadQR() {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `MediPass_SOS_${p.name.replace(/\s+/g, "_")}.png`;
    link.click();
  }

  return (
    <section className="grid gap-4 lg:grid-cols-5 lg:items-start">
      <div className="lg:col-span-5 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Cartão de Emergência Vital</h2>
        <button onClick={onEdit} disabled={!canEdit} className="text-xs font-semibold text-sky-600 hover:underline">
          <i className="fa-solid fa-pen-to-square" /> Editar Dados
        </button>
      </div>

      <div className="lg:col-span-3 wrap-anywhere glass-emergency text-white rounded-2xl p-5 shadow-lg">
        <div className="flex justify-between items-start border-b border-white/20 pb-3 mb-3">
          <div>
            <span className="bg-white/20 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider">SOS • Acesso Rápido</span>
            <h3 className="text-xl font-extrabold mt-1">{p.name}</h3>
            <p className="text-xs text-red-100">Nasc.: {birthLabel(p.birth_date)}</p>
          </div>
          <div className="bg-white text-red-700 rounded-xl px-3 py-2 text-center shadow">
            <span className="block text-[10px] font-bold uppercase">Sangue</span>
            <span className="text-xl font-black">{p.blood_type || "?"}</span>
          </div>
        </div>
        <div className="space-y-2.5 text-xs">
          <div className="bg-black/20 p-2.5 rounded-xl">
            <span className="font-bold text-amber-300 uppercase text-[10px] block"><i className="fa-solid fa-triangle-exclamation" /> Alergias Graves</span>
            <p className="font-semibold text-sm mt-0.5">{p.allergies || none}</p>
          </div>
          <div className="bg-black/20 p-2.5 rounded-xl">
            <span className="font-bold text-red-200 uppercase text-[10px] block"><i className="fa-solid fa-notes-medical" /> Condições Crónicas & Notas</span>
            <p className="font-medium mt-0.5">{p.conditions || none}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white/15 p-2.5 rounded-xl">
            <div>
              <span className="text-[10px] uppercase text-red-100 block">Contacto de Emergência</span>
              <p className="font-bold">{p.contact_name || none}</p>
            </div>
            {p.contact_phone && (
              <a href={`tel:${p.contact_phone.replace(/\s/g, "")}`} className="bg-white text-red-700 font-bold px-3 py-1.5 rounded-lg shadow flex items-center gap-1.5">
                <i className="fa-solid fa-phone" /> Ligar
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col min-[400px]:flex-row lg:flex-col items-center text-center min-[400px]:text-left lg:text-center gap-4">
        <div ref={qrRef} className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm shrink-0">
          {/* Gerado em alta resolução e mostrado pequeno */}
          <QRCodeCanvas value={payload} size={512} marginSize={2} fgColor="#0f172a" style={{ width: 112, height: 112 }} />
        </div>
        <div className="space-y-1.5">
          <h4 className="text-sm font-bold text-slate-800">QR Code de Ecrã de Bloqueio</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Guarde a imagem e use-a no ecrã de bloqueio. Quem a ler vê estes dados, mesmo sem internet. Gere de novo após editar.
          </p>
          <button onClick={downloadQR} className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5">
            <i className="fa-solid fa-download" /> Guardar Imagem QR
          </button>
        </div>
      </div>
    </section>
  );
}
