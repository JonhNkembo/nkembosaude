import Icon from "./Icon";

export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh w-full grid lg:grid-cols-2 bg-white">
      <aside className="hidden lg:flex flex-col justify-center gap-6 hero text-white p-16">
        <p className="text-3xl font-extrabold">MediPass</p>
        <p className="text-lg text-slate-300 max-w-md">Passaporte clínico e gestão de saúde para si e para quem cuida.</p>
        <ul className="space-y-3 text-slate-200">
          <li><Icon name="card" className="mr-3 text-sky-400" /> Cartão de emergência com QR code</li>
          <li><Icon name="pills" className="mr-3 text-sky-400" /> Medicação, stock e exames</li>
          <li><Icon name="folder" className="mr-3 text-sky-400" /> Arquivo clínico privado</li>
          <li><Icon name="users" className="mr-3 text-sky-400" /> Vários perfis numa conta</li>
        </ul>
      </aside>
      <main className="safe-top safe-bottom flex items-center justify-center p-5">
        <div className="stagger w-full max-w-sm space-y-4">
          <div className="text-center">
            <img src="/icon-192.png" alt="" width={72} height={72} className="logo-pop mx-auto rounded-3xl shadow-xl shadow-sky-600/30" />
            <h1 className="text-2xl font-extrabold mt-3">{title}</h1>
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
