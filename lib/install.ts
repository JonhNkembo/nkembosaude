"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// O browser pode disparar o evento antes de o React montar, por isso é captado aqui.
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => { deferred = null; notify(); });
}

export function useInstall() {
  const event = useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => deferred,
    () => null,
  );
  const [device, setDevice] = useState({ installed: true, ios: false });

  useEffect(() => {
    setDevice({
      installed: window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
      ios: /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    });
  }, []);

  async function install() {
    if (!event) return;
    await event.prompt();
    await event.userChoice;
    deferred = null;
    notify();
  }

  return { installed: device.installed, ios: device.ios, canPrompt: !!event, install };
}
