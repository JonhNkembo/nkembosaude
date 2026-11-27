"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import AuthForm from "./AuthForm";
import NewPassword from "./NewPassword";
import Splash from "./Splash";
import UiHost from "./UiHost";
import { confirmDialog } from "@/lib/ui";
import Dashboard from "./Dashboard";
import { supabase } from "@/lib/supabase";
import { clearCache, fetchData, readCache, writeCache } from "@/lib/data";
import { today } from "@/lib/format";
import { writePending } from "@/lib/pending";
import type { Data } from "@/lib/types";

/** Executa uma alteração, recarrega os dados e devolve true se a alteração foi gravada */
export type Run = (action: () => Promise<unknown>) => Promise<boolean>;

const EMPTY: Data = { profiles: [], medications: [], intakes: [], documents: [], appointments: [] };

function messageOf(e: unknown) {
  return e && typeof e === "object" && "message" in e ? String(e.message) : "Ocorreu um erro.";
}

export default function App() {
  const [auth, setAuth] = useState<"loading" | "in" | "out">("loading");
  const [data, setData] = useState<Data>(EMPTY);
  const [online, setOnline] = useState(true);
  const [synced, setSynced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [splash, setSplash] = useState<"on" | "leaving" | "off">("on");
  const [minTime, setMinTime] = useState(false);
  const working = useRef(false);
  // Muda ao terminar sessão, para ignorar respostas que cheguem atrasadas
  const epoch = useRef(0);

  const refresh = useCallback(async () => {
    const mine = epoch.current;
    try {
      const fresh = await fetchData();
      // Sem sessão válida, a resposta não pode substituir a cópia local
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || mine !== epoch.current) return;
      setData(fresh);
      writeCache(fresh);
      setSynced(true);
      setError("");
    } catch (e) {
      if (mine !== epoch.current) return;
      setSynced(false);
      if (navigator.onLine) setError(`Não foi possível sincronizar: ${messageOf(e)}`);
    }
  }, []);

  // Se recarregar a meio da recuperação, continua a pedir a nova palavra-passe
  useEffect(() => {
    try { setRecovery(sessionStorage.getItem("medipass_recovery") === "1"); } catch {}
  }, []);

  const changeRecovery = useCallback((active: boolean) => {
    setRecovery(active);
    try {
      if (active) sessionStorage.setItem("medipass_recovery", "1");
      else sessionStorage.removeItem("medipass_recovery");
    } catch {}
  }, []);

  useEffect(() => {
    const showCache = () => {
      const cached = readCache();
      if (cached) setData(cached);
      return cached;
    };
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        writePending(null);
        setAuth("in");
        if (event === "INITIAL_SESSION") showCache();
        // Fora do callback, como recomenda o Supabase, para evitar bloqueios
        if (event === "INITIAL_SESSION" || event === "SIGNED_IN") setTimeout(refresh, 0);
      } else if (event === "SIGNED_OUT") {
        epoch.current++;
        clearCache();
        changeRecovery(false);
        setData(EMPTY);
        setSynced(false);
        setAuth("out");
      } else if (event === "INITIAL_SESSION") {
        // Sem rede, o token pode não renovar: mostra o cartão a partir da cópia local
        setAuth(!navigator.onLine && showCache() ? "in" : "out");
      }
    });
    return () => listener.subscription.unsubscribe();
  }, [refresh, changeRecovery]);

  useEffect(() => {
    const update = () => {
      setOnline(navigator.onLine);
      if (!navigator.onLine) setSynced(false);
    };
    const reconnect = () => { update(); refresh(); };
    // Ao voltar à aplicação (ex.: no dia seguinte), recarrega as doses
    let day = today();
    const visible = () => {
      if (document.visibilityState === "visible" && day !== today()) {
        day = today();
        refresh();
      }
    };
    update();
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", update);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", update);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // Na primeira visita, guarda também os ficheiros já carregados
        const urls = performance.getEntriesByType("resource").map((r) => r.name)
          .filter((u) => u.startsWith(location.origin));
        reg.active?.postMessage({ type: "precache", urls: [location.origin + "/", ...urls] });
      })
      .catch(() => {});
  }, []);

  const run: Run = useCallback(async (action) => {
    if (working.current) return false;
    working.current = true;
    setBusy(true);
    setError("");
    let ok = true;
    let failure = "";
    try { await action(); } catch (e) { ok = false; failure = messageOf(e); }
    await refresh();
    if (failure) setError(failure);
    working.current = false;
    setBusy(false);
    return ok;
  }, [refresh]);

  // O ecrã de abertura dura o suficiente para não "piscar"
  useEffect(() => {
    const t = setTimeout(() => setMinTime(true), 1100);
    return () => clearTimeout(t);
  }, []);
  const ready = minTime && auth !== "loading";
  useEffect(() => {
    if (!ready) return;
    setSplash("leaving");
    const t = setTimeout(() => setSplash("off"), 500);
    return () => clearTimeout(t);
  }, [ready]);

  async function signOut() {
    if (!(await confirmDialog("Terminar sessão?", "A cópia local dos dados será apagada deste dispositivo.", "Terminar", true))) return;
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) setError(error.message);
  }

  function screen() {
    if (auth === "loading") return null;
    if (auth === "out") return <AuthForm onRecovery={changeRecovery} />;
    if (recovery) {
      return <NewPassword onDone={() => changeRecovery(false)} onCancel={() => { supabase.auth.signOut({ scope: "local" }); }} />;
    }
    return <Dashboard data={data} online={online} synced={synced} busy={busy} error={error} run={run} onSignOut={signOut} />;
  }

  return (
    <>
      {screen()}
      <UiHost />
      {splash !== "off" && <Splash leaving={splash === "leaving"} />}
    </>
  );
}
