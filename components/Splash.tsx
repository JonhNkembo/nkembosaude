// Ecrã de abertura animado
export default function Splash({ leaving }: { leaving: boolean }) {
  return (
    <div aria-label="A abrir o MediPass" role="status" className={`splash fixed inset-0 z-[80] flex flex-col items-center justify-center text-white ${leaving ? "splash-out" : ""}`}>
      <div className="relative flex items-center justify-center">
        <span className="ring" /><span className="ring ring-late" />
        <img src="/icon-512.png" alt="" width={112} height={112} className="logo-pop relative rounded-[28px] shadow-2xl" />
      </div>
      <p className="rise mt-8 text-3xl font-extrabold tracking-tight">MediPass</p>
      <p className="rise rise-late text-sm text-sky-200">A sua saúde, sempre consigo</p>
      <svg viewBox="0 0 200 40" className="mt-8 w-48" aria-hidden>
        <path className="ecg" pathLength={1} d="M0 20H62L72 20L80 6L92 36L102 12L110 20H200" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
