"use client";
import { useEffect, useState } from "react";
import AuthLayout from "./AuthLayout";
import InstallButton from "./InstallButton";
import Icon from "./Icon";
import { supabase } from "@/lib/supabase";
import { authError } from "@/lib/auth-errors";
import { readPending, writePending, type Pending } from "@/lib/pending";

const primary = "press w-full bg-sky-600 text-white py-3.5 rounded-2xl text-sm font-bold shadow-lg shadow-sky-600/25 hover:bg-sky-700";
const link = "text-sm text-sky-700 font-semibold hover:underline py-1";

export default function AuthForm({ onRecovery }: { onRecovery: (active: boolean) => void }) {
  const [view, setView] = useState<"login" | "signup" | "forgot" | "code">("login");
  const [pending, setPending] = useState<Pending | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    const saved = readPending();
    if (saved) { setPending(saved); setView("code"); }
    // Erros devolvidos pelo Google/Supabase no endereço
    const params = new URLSearchParams(window.location.search + "&" + window.location.hash.slice(1));
    if (params.get("error")) {
      setMessage(`Não foi possível iniciar sessão: ${params.get("error_description") ?? params.get("error")}`);
      window.history.replaceState(null, "", window.location.pathname);
    }
    // Ao voltar atrás a partir do Google, reativa os botões
    const back = () => setBusy(false);
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  function go(next: "login" | "signup" | "forgot") {
    writePending(null);
    setPending(null);
    setMessage("");
    setView(next);
  }

  function askCode(next: Pending, info: string) {
    writePending(next);
    setPending(next);
    setView("code");
    setMessage(info);
    setWait(60);
  }

  async function guarded(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try { await action(); }
    catch (e) { setMessage(authError(e as { code?: string; message: string })); }
    finally { setBusy(false); }
  }

  async function google() {
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin, queryParams: { prompt: "select_account" } },
    });
    if (error) { setMessage(authError(error)); setBusy(false); }
  }

  function submitCredentials(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim().toLowerCase();
    const password = String(f.get("password") ?? "");

    guarded(async () => {
      if (view === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        askCode({ email, kind: "recovery" }, "Se existir uma conta com este email, vai receber um código.");
      } else if (view === "signup") {
        if (password !== f.get("confirm")) throw new Error("As palavras-passe não são iguais.");
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        // Sem sessão = a confirmação por email está ligada (como deve estar)
        if (!data.session) {
          askCode({ email, kind: "signup" }, "Enviámos um código para o seu email. Se já tinha conta, volte atrás e inicie sessão.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error?.code === "email_not_confirmed") {
          const sent = await supabase.auth.resend({ type: "signup", email });
          askCode({ email, kind: "signup" }, sent.error ? authError(sent.error) : "Falta confirmar o email. Enviámos um novo código.");
        } else if (error) throw error;
      }
    });
  }

  function submitCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pending) return;
    const token = String(new FormData(e.currentTarget).get("code")).replace(/\D/g, "");
    guarded(async () => {
      // Avisa antes de verificar: o código de recuperação já inicia sessão
      if (pending.kind === "recovery") onRecovery(true);
      const { error } = await supabase.auth.verifyOtp({
        email: pending.email, token, type: pending.kind === "signup" ? "email" : "recovery",
      });
      if (error) {
        if (pending.kind === "recovery") onRecovery(false);
        throw error;
      }
      writePending(null);
    });
  }

  function resend() {
    if (!pending) return;
    guarded(async () => {
      const { error } = pending.kind === "signup"
        ? await supabase.auth.resend({ type: "signup", email: pending.email })
        : await supabase.auth.resetPasswordForEmail(pending.email);
      if (error) throw error;
      setMessage("Pedido enviado. Veja o email (e a pasta de spam).");
      setWait(60);
    });
  }

  const notice = message && <p role="alert" className="text-sm text-center text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">{message}</p>;

  if (view === "code" && pending) {
    return (
      <AuthLayout title="Verifique o seu email" subtitle={`Escreva o código enviado para ${pending.email}`}>
        <form onSubmit={submitCode} className="space-y-3">
          <label className="block text-sm font-semibold">Código de confirmação
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,12}" maxLength={12}
              placeholder="000000" className="field text-center tracking-[0.35em] font-bold" />
          </label>
          <button disabled={busy} className={primary}>{busy ? "Aguarde..." : "Confirmar código"}</button>
        </form>
        {notice}
        <div className="flex flex-col items-center">
          <button type="button" onClick={resend} disabled={busy || wait > 0} className={link}>
            {wait > 0 ? `Reenviar código em ${wait}s` : "Reenviar código"}
          </button>
          <button type="button" onClick={() => go(pending.kind === "signup" ? "signup" : "forgot")} className={link}>Usar outro email</button>
          <button type="button" onClick={() => go("login")} className={link}>Voltar ao início de sessão</button>
        </div>
      </AuthLayout>
    );
  }

  const titles = {
    login: ["Entrar no MediPass", "Aceda à sua ficha de saúde"],
    signup: ["Criar conta", "Vai receber um código de confirmação por email"],
    forgot: ["Recuperar acesso", "Enviamos um código para definir nova palavra-passe"],
    code: ["Entrar no MediPass", ""],
  } as const;

  return (
    <AuthLayout title={titles[view][0]} subtitle={titles[view][1]}>
      {view !== "forgot" && (
        <>
          <button type="button" onClick={google} disabled={busy} className="press w-full flex items-center justify-center gap-3 border border-slate-200 shadow-sm py-3.5 rounded-2xl text-sm font-bold hover:bg-slate-50">
            <Icon name="google" /> Continuar com Google
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />ou com email<span className="h-px flex-1 bg-slate-200" /></div>
        </>
      )}
      <form key={view} onSubmit={submitCredentials} className="space-y-3">
        <label className="block text-sm font-semibold">Email
          <input name="email" type="email" autoComplete="email" required className="field" />
        </label>
        {view !== "forgot" && (
          <label className="block text-sm font-semibold">Palavra-passe
            <input name="password" type="password" required minLength={view === "signup" ? 8 : undefined} autoComplete={view === "signup" ? "new-password" : "current-password"} className="field" />
          </label>
        )}
        {view === "signup" && (
          <label className="block text-sm font-semibold">Repetir palavra-passe
            <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field" />
          </label>
        )}
        <button disabled={busy} className={primary}>
          {busy ? "Aguarde..." : view === "signup" ? "Criar conta" : view === "forgot" ? "Enviar código" : "Entrar"}
        </button>
      </form>
      {notice}
      <div className="flex flex-col items-center">
        {view === "login" && <button type="button" onClick={() => go("forgot")} className={link}>Esqueci-me da palavra-passe</button>}
        <button type="button" onClick={() => go(view === "login" ? "signup" : "login")} className={link}>
          {view === "login" ? "Criar uma conta nova" : "Já tenho conta"}
        </button>
        <InstallButton className={`${link} flex items-center gap-2`} />
      </div>
    </AuthLayout>
  );
}
