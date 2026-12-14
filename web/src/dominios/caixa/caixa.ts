// Regras puras da Caixa do cliente (migração 139): áreas, competência e o "novo" de cada documento.
// O banco é a fonte da verdade (área e competência padrão em app.caixa_area_padrao/app.caixa_competencia_padrao);
// aqui ficam só os nomes, a ordem das pastas e a montagem do caminho do arquivo, para a tela e para o teste.

export const AREAS_CAIXA = [
  { id: "fiscal", nome: "Fiscal" },
  { id: "dp", nome: "Departamento Pessoal" },
  { id: "contabil", nome: "Contábil" },
  { id: "societario", nome: "Societário" },
  { id: "financeiro", nome: "Financeiro" },
  { id: "outros", nome: "Outros" },
] as const;
export type AreaCaixa = (typeof AREAS_CAIXA)[number]["id"];

export const nomeArea = (a: string | null | undefined) => AREAS_CAIXA.find((x) => x.id === a)?.nome ?? "Outros";

/** "2026-11-01" → "11/2026"; vazio → "". */
export const competenciaBR = (c: string | null | undefined) => (c ? `${c.slice(5, 7)}/${c.slice(0, 4)}` : "");

/** Valor do campo <input type="month"> ("2026-11") → primeiro dia ("2026-11-01"); vazio → null. */
export const competenciaDoMes = (m: string) => (/^\d{4}-\d{2}$/.test(m) ? `${m}-01` : null);

/** Mês anterior ao de "hoje" no formato do <input type="month"> — a competência mais comum de uma guia. */
export function mesAnterior(hoje: string): string {
  const [a, m] = hoje.slice(0, 7).split("-").map(Number);
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
}

/** Nome de arquivo seguro para o armazenamento (sem acento, espaço nem símbolo). */
export function nomeSeguro(nome: string) {
  return (
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^\w.\-]+/g, "_")
      .slice(-120) || "arquivo"
  );
}

/** Caminho do documento da Caixa: <org>/caixa/<cliente>/<instante>-<nome> (o gatilho do banco confere a pasta). */
export const caminhoCaixa = (org: string, cliente: string, nome: string, instante: number) =>
  `${org}/caixa/${cliente}/${instante}-${nomeSeguro(nome)}`;

export interface DocCaixa {
  id: string;
  nome: string;
  caixa_area: string | null;
  competencia: string | null;
  publicado_em: string | null;
  enviado_em: string;
}

/** Pastas da Caixa: área (na ordem fixa) e, dentro dela, competência da mais nova para a mais antiga. */
export function pastas<T extends DocCaixa>(
  docs: T[],
): { area: string; nome: string; total: number; competencias: { competencia: string | null; docs: T[] }[] }[] {
  return AREAS_CAIXA.map((a) => {
    const daArea = docs.filter((d) => (d.caixa_area ?? "outros") === a.id);
    const comp = new Map<string, T[]>();
    for (const d of daArea) {
      const k = d.competencia ?? "";
      comp.set(k, [...(comp.get(k) ?? []), d]);
    }
    const competencias = [...comp.entries()]
      .sort(([x], [y]) => (x === "" ? 1 : y === "" ? -1 : y.localeCompare(x)))
      .map(([k, l]) => ({
        competencia: k || null,
        docs: l.sort((p, q) => (q.publicado_em ?? q.enviado_em).localeCompare(p.publicado_em ?? p.enviado_em)),
      }));
    return { area: a.id, nome: a.nome, total: daArea.length, competencias };
  }).filter((p) => p.total > 0);
}

/** Documento da MDC ainda não aberto por esta pessoa. */
export const ehNovo = (id: string, vistos: ReadonlySet<string>) => !vistos.has(id);

// ---------------------------------------------------------------- lote pelo CNPJ (Fase C, 14/12/2026)

/** CNPJ (14 dígitos) escrito no nome do arquivo, com ou sem pontuação; null se não houver. */
export function cnpjNoNome(nome: string): string | null {
  const m = /(\d{2})\.?(\d{3})\.?(\d{3})\/?(\d{4})-?(\d{2})/.exec(nome.replace(/_/g, " "));
  return m ? m.slice(1).join("") : null;
}

export type Casamento<C> = { cliente: C | null; como: "cnpj" | "raiz" | "nenhum" };

/**
 * Cliente do arquivo pelo CNPJ do nome: igual = "cnpj"; sem igual, a mesma raiz (8 primeiros dígitos) de UM cliente só
 * = "raiz" (filial sem cadastro próprio; a equipe confere); senão "nenhum". A equipe sempre confirma antes de publicar.
 */
export function clienteDoArquivo<C extends { cnpj?: string | null }>(nome: string, clientes: C[]): Casamento<C> {
  const cnpj = cnpjNoNome(nome);
  if (!cnpj) return { cliente: null, como: "nenhum" };
  const dig = (c: C) => (c.cnpj ?? "").replace(/\D/g, "");
  const igual = clientes.find((c) => dig(c) === cnpj);
  if (igual) return { cliente: igual, como: "cnpj" };
  const raiz = clientes.filter((c) => dig(c).slice(0, 8) === cnpj.slice(0, 8));
  return raiz.length === 1 ? { cliente: raiz[0], como: "raiz" } : { cliente: null, como: "nenhum" };
}
