// Limpa uma lista de módulos (de uma pessoa ou de um perfil) antes de abrir a janela de edição e antes de gravar:
// fica só o que ainda existe no catálogo e não está desligado. Assim um módulo desligado depois (ex.: Licenças,
// Vencimentos) não volta para o banco e não trava o "Salvar" (correção de 18/12/2026, migração 143).
import type { PapelApp } from "./tipos";

/**
 * Devolve só os módulos que continuam ligados no catálogo.
 * `ferramentas` é o catálogo do HUB (com `status`); "em breve" e "beta" ficam, como no banco; "desligado" sai.
 */
export function semModulosDesligados(
  modulos: Record<string, PapelApp> | null | undefined,
  ferramentas: readonly { slug: string; status: string }[],
): Record<string, PapelApp> {
  const ligados = new Set(ferramentas.filter((f) => f.status !== "desligado").map((f) => f.slug));
  return Object.fromEntries(Object.entries(modulos ?? {}).filter(([slug]) => ligados.has(slug)));
}
