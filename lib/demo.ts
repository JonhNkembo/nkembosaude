// Dados fictícios do modelo original, para experimentar a aplicação
import { supabase } from "./supabase";

export async function loadDemo() {
  const demo = [
    {
      profile: { name: "João Nkembo", relation: "Titular", birth_date: "2004-04-06", blood_type: "O+", allergies: "Penicilina, Dipirona, Camarão", conditions: "Asma ligeira (inalador Salbutamol SOS)", contact_name: "Ana Nkembo (Irmã)", contact_phone: "+244923000111", is_elderly: false },
      meds: [{ name: "Vitamina D3 2000 UI", dose_time: "08:00", stock: 24 }, { name: "Montelucaste 10mg", dose_time: "21:00", stock: 4 }],
    },
    {
      profile: { name: "Maria Nkembo", relation: "Mãe • Idosa", birth_date: "1958-08-15", blood_type: "A+", allergies: "Anti-inflamatórios (Ibuprofeno)", conditions: "Hipertensão Arterial Controlada", contact_name: "João Nkembo (Filho / Cuidador)", contact_phone: "+244923111222", is_elderly: true },
      meds: [{ name: "Losartana Potássica 50mg", dose_time: "08:00", stock: 3 }, { name: "Ácido Acetilsalicílico 100mg", dose_time: "13:00", stock: 18 }],
    },
    {
      profile: { name: "Lucas Nkembo", relation: "Sobrinho", birth_date: "2019-02-10", blood_type: "O-", allergies: "Amendoim, Corante Tartrazina", conditions: "Sem doenças crónicas", contact_name: "João Nkembo (Tio)", contact_phone: "+244923111222", is_elderly: false },
      meds: [{ name: "Xarope Multivitamínico 5ml", dose_time: "09:00", stock: 15 }],
    },
  ];
  // Inserções em sequência para manter o titular em primeiro lugar
  for (const { profile, meds } of demo) {
    const { data, error } = await supabase.from("profiles").insert(profile).select("id").single();
    if (error) throw error;
    const res = await supabase.from("medications").insert(meds.map((m) => ({ ...m, profile_id: data.id })));
    if (res.error) throw res.error;
  }
}
