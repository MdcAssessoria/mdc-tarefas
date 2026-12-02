// Resposta da Função ledgra-equipe (133): o Ledgra diz, pessoa por pessoa, o que fez com os módulos marcados no HUB.
// Aqui viram uma frase simples para o aviso da tela Pessoas e acessos.

export interface ResultadoLedgra {
  email: string;
  situacao: string;
  motivo?: string;
}

const OK = new Set(["atualizado", "incluido", "sem_mudanca", "administrador"]);

/** Frase para o aviso: o que foi atualizado e, com nome, o que ficou de fora e por quê. */
export function resumoLedgra(resultados: ResultadoLedgra[]): string {
  if (resultados.length === 0) return "";
  const ok = resultados.filter((r) => OK.has(r.situacao));
  const fora = resultados.filter((r) => !ok.includes(r));
  // incluído na Equipe MDC do Ledgra: deu certo, mas o Ledgra avisa o que falta (a carteira)
  const avisos = ok.filter((r) => r.situacao === "incluido" && r.motivo).map((r) => `${r.email}: ${r.motivo}`);
  const partes: string[] = [];
  if (fora.length === 0)
    partes.push(resultados.length === 1 ? "O Ledgra recebeu os módulos." : `O Ledgra recebeu os módulos de ${ok.length} pessoas.`);
  else if (ok.length > 0) partes.push(`O Ledgra recebeu os módulos de ${ok.length} de ${resultados.length} pessoas.`);
  for (const r of fora.slice(0, 5)) partes.push(r.motivo ?? `${r.email}: não foi atualizado no Ledgra.`);
  if (fora.length > 5) partes.push(`E mais ${fora.length - 5} pessoa(s) sem atualização.`);
  partes.push(...avisos.slice(0, 5));
  return partes.join(" ");
}
