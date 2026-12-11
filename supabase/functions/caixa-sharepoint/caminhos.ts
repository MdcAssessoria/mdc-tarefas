// Peças puras da Função caixa-sharepoint (testadas em caminhos_test.ts, sem rede): nome da pasta do cliente, pastas
// da área e da competência e nome seguro do arquivo no SharePoint. Destino decidido pelo Edvaldo (11/12/2026):
// Arquivo do Ledgra › Clientes › <RAZÃO - CNPJ> › Portal › <Área> › <AAAA-MM> › <arquivo>.

const NOME_AREA: Record<string, string> = {
  fiscal: "Fiscal",
  dp: "Departamento Pessoal",
  contabil: "Contábil",
  societario: "Societário",
  financeiro: "Financeiro",
  outros: "Outros",
};
export const pastaDaArea = (a: string | null) => NOME_AREA[a ?? ""] ?? "Outros";

/** "2026-11-01" → "2026-11"; sem competência → "Sem competência". */
export const pastaDaCompetencia = (c: string | null) => (c && /^\d{4}-\d{2}/.test(c) ? c.slice(0, 7) : "Sem competência");

/** Caracteres que o SharePoint não aceita em nome de pasta ou arquivo (" * : < > ? / \ |), espaços nas pontas e ponto final. */
export function nomeSharepoint(nome: string): string {
  const limpo = nome
    .replace(/["*:<>?/\\|#%]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/, "");
  return (limpo || "arquivo").slice(0, 200);
}

/** Nome da pasta nova do cliente, no padrão do Arquivo do Ledgra: "RAZÃO SOCIAL - 00000000000000". */
export const pastaNovaDoCliente = (razao: string, cnpj: string) =>
  nomeSharepoint(`${razao.toUpperCase()} - ${cnpj.replace(/\D/g, "")}`);

/** Acha a pasta do cliente pelo CNPJ no fim do nome ("… - 26255288000139"); sem CNPJ, pelo nome igual. */
export function acharPastaDoCliente<T extends { name: string }>(pastas: T[], cnpj: string, razao: string): T | undefined {
  const digitos = cnpj.replace(/\D/g, "");
  if (digitos.length >= 11) {
    const achou = pastas.find((p) => p.name.replace(/\D/g, "").endsWith(digitos));
    if (achou) return achou;
  }
  const alvo = razao.trim().toLowerCase();
  return pastas.find((p) => p.name.trim().toLowerCase() === alvo || p.name.trim().toLowerCase().startsWith(`${alvo} - `));
}

/** Caminho relativo à pasta do cliente: ["Portal", "Fiscal", "2026-11"]. */
export const caminhoDentroDoCliente = (subpasta: string, area: string | null, competencia: string | null) => [
  nomeSharepoint(subpasta || "Portal"),
  pastaDaArea(area),
  pastaDaCompetencia(competencia),
];

/** Nome do arquivo no SharePoint sem o carimbo de tempo do HUB ("1765400000000-DAS.pdf" → "DAS.pdf"). */
export const nomeDoArquivo = (nome: string) => nomeSharepoint(nome.replace(/^\d{10,}-/, ""));
