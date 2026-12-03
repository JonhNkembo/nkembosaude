/** Data local (não UTC) no formato AAAA-MM-DD */
export function today(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" }) {
  return new Date(iso + "T00:00:00").toLocaleDateString("pt-PT", opts);
}

export function birthLabel(iso: string | null, now = new Date()) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return `${formatDate(iso)} (${age} anos)`;
}

export function isOverdue(doseTime: string, now = new Date()) {
  const [h, m] = doseTime.split(":").map(Number);
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m + 30;
}

/** Iniciais para o avatar do perfil (primeira e última palavra do nome) */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}
