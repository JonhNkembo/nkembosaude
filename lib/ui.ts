// Avisos, diálogos e vibração, sem as janelas cinzentas do browser
export type DialogRequest = {
  title: string; message: string; confirmLabel: string; danger?: boolean;
  number?: number; resolve: (value: string | null) => void;
};

let showDialog: ((r: DialogRequest | null) => void) | null = null;
let showToast: ((text: string) => void) | null = null;

export function connectUi(dialog: typeof showDialog, toast: typeof showToast) {
  showDialog = dialog;
  showToast = toast;
}

function ask(request: Omit<DialogRequest, "resolve">) {
  return new Promise<string | null>((resolve) => {
    if (!showDialog) return resolve(null);
    showDialog({ ...request, resolve: (v) => { showDialog?.(null); resolve(v); } });
  });
}

export async function confirmDialog(title: string, message: string, confirmLabel = "Confirmar", danger = false) {
  return (await ask({ title, message, confirmLabel, danger })) !== null;
}

export async function numberDialog(title: string, message: string, current: number) {
  const value = await ask({ title, message, confirmLabel: "Guardar", number: current });
  return value === null ? null : Number(value);
}

export const toast = (text: string) => showToast?.(text);

// Só funciona em alguns telemóveis (o iPhone não suporta)
export function vibrate(pattern: number | number[] = 12) {
  try { navigator.vibrate?.(pattern); } catch {}
}
