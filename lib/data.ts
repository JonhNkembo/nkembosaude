import { supabase } from "./supabase";
import { today } from "./format";
import type { Data } from "./types";

const CACHE_KEY = "nkembo_cache";
// Nome antigo (antes do NkemboSaúde): a cópia com dados de saúde tem de ser apagada também
const LEGACY_CACHE_KEY = "medipass_cache";

export async function fetchData(): Promise<Data> {
  const [p, m, i, d, a] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at"),
    supabase.from("medications").select("*").order("dose_time"),
    supabase.from("medication_intakes").select("medication_id,taken_on").eq("taken_on", today()),
    supabase.from("documents").select("*").order("doc_date", { ascending: false }),
    supabase.from("appointments").select("*").gte("scheduled_on", today()).order("scheduled_on"),
  ]);
  const error = p.error ?? m.error ?? i.error ?? d.error ?? a.error;
  if (error) throw error;
  return {
    profiles: p.data!, medications: m.data!, intakes: i.data!,
    documents: d.data!, appointments: a.data!,
  };
}

// Cópia local só para leitura sem internet. É apagada ao terminar sessão.
export function readCache(): Data | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Data) : null;
  } catch {
    return null;
  }
}
export function writeCache(data: Data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    localStorage.removeItem(LEGACY_CACHE_KEY);
  } catch {}
}
export function clearCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(LEGACY_CACHE_KEY);
  } catch {}
}
