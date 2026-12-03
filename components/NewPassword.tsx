"use client";
import { useState } from "react";
import AuthLayout from "./AuthLayout";
import { supabase } from "@/lib/supabase";
import { authError } from "@/lib/auth-errors";

export default function NewPassword({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password !== f.get("confirm")) return setMessage("As palavras-passe não são iguais.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(authError(error));
    else onDone();
  }

  return (
    <AuthLayout title="Nova palavra-passe" subtitle="Escolha pelo menos 8 caracteres">
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-semibold">Nova palavra-passe<input name="password" type="password" minLength={8} required autoComplete="new-password" className="field" /></label>
        <label className="block text-sm font-semibold">Repetir<input name="confirm" type="password" minLength={8} required autoComplete="new-password" className="field" /></label>
        <button disabled={busy} className="btn btn-primary w-full">Guardar</button>
      </form>
      {message && <p role="alert" className="text-sm text-center text-gold-ink bg-gold-tint border border-gold/60 rounded-xl p-3">{message}</p>}
      <button type="button" onClick={onCancel} className="w-full text-[15px] text-leaf font-semibold hover:underline py-2">Cancelar e sair</button>
    </AuthLayout>
  );
}
