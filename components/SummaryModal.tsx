import Modal from "./Modal";
import Logo from "./Logo";
import { birthLabel, today } from "@/lib/format";
import type { Data, Profile } from "@/lib/types";

export default function SummaryModal({ profile: p, data, onClose }: { profile: Profile; data: Data; onClose: () => void }) {
  const meds = data.medications.filter((m) => m.profile_id === p.id);
  const taken = new Set(data.intakes.filter((i) => i.taken_on === today()).map((i) => i.medication_id));
  const none = "Não informado";
  const rows = [
    ["Paciente", p.name],
    ["Nascimento", birthLabel(p.birth_date)],
    ["Grupo sanguíneo", p.blood_type || none],
    ["Alergias declaradas", p.allergies || none],
    ["Condições crónicas", p.conditions || none],
  ] as const;

  return (
    <Modal title="Resumo para consulta médica" onClose={onClose}>
      <div className="text-[15px] space-y-5">
        <Logo size={26} />
        <dl className="rounded-2xl border border-line divide-y divide-line">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[8.5rem_1fr] gap-3 px-4 py-2.5">
              <dt className="text-muted">{label}</dt>
              <dd className={`font-semibold wrap-anywhere ${label === "Grupo sanguíneo" && p.blood_type ? "text-sos" : ""}`}>{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h4 className="font-display text-lg font-bold tracking-tight mb-2">
            Medicação atual <span className="font-sans text-sm font-medium text-muted">({meds.filter((m) => taken.has(m.id)).length} de {meds.length} confirmadas hoje)</span>
          </h4>
          {meds.length === 0 ? <p className="text-muted">Sem medicamentos registados.</p> : (
            <ul className="rounded-2xl border border-line divide-y divide-line">
              {meds.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="wrap-anywhere"><strong>{m.name}</strong> <span className="text-muted tabular-nums">{m.dose_time.slice(0, 5)}</span></span>
                  <span className={`shrink-0 text-sm ${taken.has(m.id) ? "text-leaf font-semibold" : "text-muted"}`}>{taken.has(m.id) ? "Dose confirmada hoje" : "Pendente"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-xs text-muted">Gerado pelo NkemboSaúde em {new Date().toLocaleString("pt-PT")} a partir de dados introduzidos pelo utilizador.</p>
      </div>
      <div className="flex justify-end pt-3 pb-1 border-t border-line no-print">
        <button onClick={() => window.print()} className="btn btn-primary"><i className="fa-solid fa-print" /> Imprimir ou guardar em PDF</button>
      </div>
    </Modal>
  );
}
