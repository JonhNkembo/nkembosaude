// Guarda o passo do código, para não se perder ao ir à app de email.
export type Pending = { email: string; kind: "signup" | "recovery" };
const KEY = "medipass_pending";

export function readPending(): Pending | null {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
}
export function writePending(value: Pending | null) {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value));
    else localStorage.removeItem(KEY);
  } catch {}
}
