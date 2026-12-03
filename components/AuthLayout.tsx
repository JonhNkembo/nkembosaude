import Logo from "./Logo";

export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh w-full grid lg:grid-cols-[1.05fr_1fr] bg-paper">
      <aside className="on-dark relative hidden lg:flex flex-col justify-center gap-12 bg-forest text-white p-16 overflow-hidden">
        {/* A mesma moldura fina do cartão SOS */}
        <div aria-hidden className="pointer-events-none absolute inset-6 rounded-[2rem] border border-white/15" />
        <Logo tone="light" size={46} className="relative" />
        <div className="relative space-y-9">
          <p className="font-display text-[2.6rem] leading-[1.1] font-extrabold tracking-tight max-w-md">
            Passaporte clínico e gestão de saúde para si e para quem cuida.
          </p>
          <ul className="space-y-4 text-[1.05rem] text-white/90">
            <li className="flex items-center gap-4"><i className="fa-solid fa-id-card-clip text-gold w-6 text-center" /> Cartão de emergência com QR code</li>
            <li className="flex items-center gap-4"><i className="fa-solid fa-pills text-gold w-6 text-center" /> Medicação, stock e exames</li>
            <li className="flex items-center gap-4"><i className="fa-solid fa-folder-open text-gold w-6 text-center" /> Arquivo clínico privado</li>
            <li className="flex items-center gap-4"><i className="fa-solid fa-users text-gold w-6 text-center" /> Vários perfis numa conta</li>
          </ul>
        </div>
      </aside>
      <main className="safe-top safe-bottom flex items-center justify-center px-5">
        <div className="w-full max-w-sm space-y-4">
          <div className="text-center pb-1">
            <Logo size={40} className="lg:hidden mb-6" />
            <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight">{title}</h1>
            <p className="text-[15px] text-muted mt-1.5">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
