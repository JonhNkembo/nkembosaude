// Marca provisória: um N com a diagonal a dourado. Substitua pelo logótipo final quando existir.
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="64" height="64" rx="15" fill="#0f6b57" />
      <path d="M20 46V18M44 46V18" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <path d="M20 18 44 46" stroke="#f0b100" strokeWidth="6.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Logo({ size = 32, tone = "dark", className = "" }: { size?: number; tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span
        style={{ fontSize: size * 0.62 }}
        className={`font-display font-extrabold leading-none tracking-tight ${tone === "light" ? "text-white" : "text-ink"}`}
      >
        NkemboSaúde
      </span>
    </span>
  );
}
