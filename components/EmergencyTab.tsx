"use client";
import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import Icon from "./Icon";
import Modal from "./Modal";
import { birthLabel } from "@/lib/format";
import { toast, vibrate } from "@/lib/ui";
import type { Profile } from "@/lib/types";

export default function EmergencyTab({ profile: p, canEdit, onEdit }: { profile: Profile; canEdit: boolean; onEdit: () => void }) {
  const qrRef = useRef<HTMLDivElement>(null);
  const [bigQr, setBigQr] = useState(false);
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
    vibrate();
    toast("Imagem QR pronta");
  }

  return (
    <section className="stagger grid gap-4 lg:grid-cols-5 lg:items-start">
      <div className="lg:col-span-5 flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Cartão de emergência</h2>
        <button onClick={onEdit} disabled={!canEdit} className="press shrink-0 flex items-center gap-1.5 text-xs font-bold text-sky-700 bg-sky-100 rounded-full px-3 py-2">
          <Icon name="edit" /> Editar
        </button>
      </div>

      <div className="lg:col-span-3 wrap-anywhere glass-emergency text-white rounded-3xl p-5 shadow-xl shadow-red-900/20">
        <div className="flex justify-between items-start gap-3 border-b border-white/20 pb-4 mb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-white/20 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full tracking-wider">
              <span className="beat"><Icon name="pulse" /></span> SOS • Acesso rápido
            </span>
            <h3 className="text-2xl font-extrabold mt-2 leading-tight">{p.name}</h3>
            <p className="text-xs text-red-100 mt-1">Nasc.: {birthLabel(p.birth_date)}</p>
          </div>
          <div className="shrink-0 bg-white text-red-700 rounded-2xl px-3.5 py-2.5 text-center shadow-lg">
            <span className="block text-[10px] font-bold uppercase">Sangue</span>
            <span className="text-2xl font-black">{p.blood_type || "?"}</span>
          </div>
        </div>
        <div className="space-y-2.5 text-xs">
          <div className="bg-black/20 p-3 rounded-2xl">
            <span className="font-bold text-amber-300 uppercase text-[10px] flex items-center gap-1.5"><Icon name="warning" /> Alergias graves</span>
            <p className="font-bold text-base mt-1">{p.allergies || none}</p>
          </div>
          <div className="bg-black/20 p-3 rounded-2xl">
            <span className="font-bold text-red-200 uppercase text-[10px] flex items-center gap-1.5"><Icon name="notes" /> Condições crónicas e notas</span>
            <p className="font-medium text-sm mt-1">{p.conditions || none}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white/15 p-3 rounded-2xl">
            <div>
              <span className="text-[10px] uppercase text-red-100 block">Contacto de emergência</span>
              <p className="font-bold text-sm">{p.contact_name || none}</p>
            </div>
            {p.contact_phone && (
              <a href={`tel:${p.contact_phone.replace(/\s/g, "")}`} onClick={() => vibrate()} className="press bg-white text-red-700 font-extrabold px-4 py-2.5 rounded-full text-sm shadow flex items-center gap-2">
                <Icon name="phone" /> Ligar
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white rounded-3xl p-4 shadow-sm flex flex-col min-[400px]:flex-row lg:flex-col items-center text-center min-[400px]:text-left lg:text-center gap-4">
        <button type="button" onClick={() => { vibrate(); setBigQr(true); }} aria-label="Ampliar QR code" className="press shrink-0 bg-white p-2 rounded-2xl border border-slate-200">
          <div ref={qrRef}>
            {/* Gerado em alta resolução e mostrado pequeno */}
            <QRCodeCanvas value={payload} size={512} marginSize={2} fgColor="#0f172a" style={{ width: 112, height: 112 }} />
          </div>
          <span className="flex items-center justify-center gap-1 text-[10px] font-bold text-sky-700 pt-1"><Icon name="expand" /> Toque para ampliar</span>
        </button>
        <div className="space-y-2">
          <h4 className="text-sm font-bold">QR code de emergência</h4>
          <p className="text-xs text-slate-500 leading-relaxed">Use-o no ecrã de bloqueio. Quem o ler vê estes dados, mesmo sem internet. Gere de novo após editar.</p>
          <button onClick={downloadQR} className="press text-xs bg-slate-900 text-white px-4 py-2.5 rounded-full font-bold inline-flex items-center gap-2">
            <Icon name="download" /> Guardar imagem
          </button>
        </div>
      </div>

      {bigQr && (
        <Modal title="Mostre ao socorrista" onClose={() => setBigQr(false)}>
          <QRCodeCanvas value={payload} size={640} marginSize={3} fgColor="#0f172a" style={{ width: "100%", maxWidth: 360, height: "auto", aspectRatio: "1", margin: "0 auto", display: "block" }} />
          <p className="text-center text-lg font-extrabold">{p.name} • <span className="text-red-600">{p.blood_type || "?"}</span></p>
        </Modal>
      )}
    </section>
  );
}
