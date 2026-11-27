"use client";
import { useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { useInstall } from "@/lib/install";

export default function InstallButton({ className }: { className: string }) {
  const { installed, ios, canPrompt, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (installed) return null;

  return (
    <>
      <button type="button" onClick={() => (canPrompt ? install() : setHelp(true))} className={className}>
        <Icon name="phoneApp" /> Instalar app
      </button>
      {help && (
        <Modal title="Instalar o MediPass" onClose={() => setHelp(false)}>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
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
          <p className="text-xs text-slate-500">A instalação exige que o site esteja publicado com HTTPS.</p>
        </Modal>
      )}
    </>
  );
}
