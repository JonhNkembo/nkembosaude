// Assistente por regras (sem IA), com respostas fixas. Rever com um profissional de saúde antes de publicar.
const answers: { keys: string[]; reply: string }[] = [
  {
    keys: ["leucócito", "leucocito"],
    reply: "Leucócitos (glóbulos brancos) são células de defesa do organismo. Valores elevados (leucocitose) podem ter várias causas, como infeções, inflamação ou stress físico. Só o médico pode interpretar o resultado.",
  },
  {
    keys: ["insulina"],
    reply: "Insulina por abrir: no frigorífico (2°C a 8°C), sem congelar. Depois de aberta, o prazo e a temperatura variam conforme o tipo: confirme na bula ou com o farmacêutico.",
  },
  {
    keys: ["jejum", "prandial"],
    reply: "«Em jejum» significa sem ter comido; «pós-prandial» significa depois de uma refeição. O intervalo exato depende do medicamento ou do exame: siga a receita, a bula ou as indicações do laboratório.",
  },
];

export function reply(question: string) {
  const q = question.toLowerCase();
  return (
    answers.find((a) => a.keys.some((k) => q.includes(k)))?.reply ??
    "Não tenho informação sobre esta dúvida. Consulte a bula, um farmacêutico ou o seu médico. Numa emergência, procure ajuda médica imediatamente."
  );
}
