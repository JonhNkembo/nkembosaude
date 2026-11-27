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
        <button disabled={busy} className="press w-full bg-sky-600 text-white py-3.5 rounded-2xl text-sm font-bold">Guardar</button>
      </form>
      {message && <p role="alert" className="text-sm text-center text-amber-900">{message}</p>}
      <button type="button" onClick={onCancel} className="w-full text-sm text-sky-700 font-semibold">Cancelar e sair</button>
    </AuthLayout>
  );
}
