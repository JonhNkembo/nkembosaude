export type Profile = {
  id: string;
  name: string;
  relation: string;
  birth_date: string | null;
  blood_type: string;
  allergies: string;
  conditions: string;
  contact_name: string;
  contact_phone: string;
  is_elderly: boolean;
};
export type Medication = { id: string; profile_id: string; name: string; dose_time: string; stock: number };
export type Intake = { medication_id: string; taken_on: string };
export type DocType = "Receita" | "Exame";
export type Doc = {
  id: string; profile_id: string; title: string; type: DocType;
  doctor: string; doc_date: string; storage_path: string;
};
export type Appointment = { id: string; profile_id: string; title: string; location: string; scheduled_on: string };
export type Data = {
  profiles: Profile[];
  medications: Medication[];
  intakes: Intake[];
  documents: Doc[];
  appointments: Appointment[];
};
