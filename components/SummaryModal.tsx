import Modal from "./Modal";
import Icon from "./Icon";
import { birthLabel, today } from "@/lib/format";
import type { Data, Profile } from "@/lib/types";

export default function SummaryModal({ profile: p, data, onClose }: { profile: Profile; data: Data; onClose: () => void }) {
  const meds = data.medications.filter((m) => m.profile_id === p.id);
  const taken = new Set(data.intakes.filter((i) => i.taken_on === today()).map((i) => i.medication_id));
  const none = "Não informado";
  return (
    <Modal title="Resumo para Consulta Médica" onClose={onClose}>
      <div className="text-xs space-y-3 text-slate-700">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <p><strong>Paciente:</strong> {p.name} — Nasc.: {birthLabel(p.birth_date)}</p>
          <p><strong>Grupo Sanguíneo:</strong> <span className="text-red-600 font-bold">{p.blood_type || none}</span></p>
          <p><strong>Alergias Declaradas:</strong> {p.allergies || none}</p>
          <p><strong>Condições Crónicas:</strong> {p.conditions || none}</p>
        </div>
        <div>
          <p className="font-bold text-slate-900 mb-1">Medicação Atual (confirmadas hoje: {meds.filter((m) => taken.has(m.id)).length}/{meds.length}):</p>
          <ul className="space-y-1">
            {meds.map((m) => <li key={m.id}>• <strong>{m.name}</strong> ({m.dose_time.slice(0, 5)}) — {taken.has(m.id) ? "Dose confirmada hoje" : "Pendente"}</li>)}
          </ul>
        </div>
        <p className="text-[11px] text-slate-400 italic">Gerado pelo MediPass em {new Date().toLocaleString("pt-PT")} a partir de dados introduzidos pelo utilizador.</p>
      </div>
      <div className="flex justify-end pt-2 border-t border-slate-200 no-print">
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold flex items-center gap-1.5"><Icon name="print" /> Guardar / Imprimir PDF</button>
      </div>
    </Modal>
  );
}
