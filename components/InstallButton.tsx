"use client";
import { useState } from "react";
import Modal from "./Modal";
import { useInstall } from "@/lib/install";

// compact: mostra só o ícone (o texto fica para leitores de ecrã)
export default function InstallButton({ className, compact = false }: { className: string; compact?: boolean }) {
  const { installed, ios, canPrompt, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (installed) return null;

  return (
    <>
      <button type="button" onClick={() => (canPrompt ? install() : setHelp(true))} title="Instalar app" className={className}>
        <i className="fa-solid fa-mobile-screen-button" /> <span className={compact ? "sr-only" : ""}>Instalar app</span>
      </button>
      {help && (
        <Modal title="Instalar o NkemboSaúde" onClose={() => setHelp(false)}>
          <ol className="list-decimal pl-5 space-y-2 text-[15px] text-ink">
            {ios ? (
              <>
                <li>Abra este site no <strong>Safari</strong>.</li>
                <li>Toque em <strong>Partilhar</strong> (quadrado com seta para cima).</li>
                <li>Escolha <strong>Adicionar ao ecrã principal</strong> e confirme.</li>
              </>
            ) : (
              <>
                <li>Abra este site no <strong>Chrome</strong>.</li>
                <li>Abra o menu <strong>⋮</strong>.</li>
                <li>Escolha <strong>Instalar app</strong> ou <strong>Adicionar ao ecrã principal</strong>.</li>
              </>
            )}
          </ol>
          <p className="text-sm text-muted pb-1">A instalação exige que o site esteja publicado com HTTPS.</p>
        </Modal>
      )}
    </>
  );
}
