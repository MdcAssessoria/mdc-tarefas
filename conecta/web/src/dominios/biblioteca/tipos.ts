// Tipos de documento, situações e nomes de pasta da biblioteca (mesma árvore da pasta "Intranet" no SharePoint).

export const TIPOS = {
  POL: "Políticas",
  NOR: "Normas internas",
  POP: "Procedimentos",
  LEG: "Legislação",
  MOD: "Modelos e formulários",
  TRE: "Treinamentos",
} as const;
export type Tipo = keyof typeof TIPOS;

export const SITUACOES = {
  rascunho: { nome: "Rascunho", tom: "cinza" },
  vigente: { nome: "Vigente", tom: "verde" },
  revisao: { nome: "Em revisão", tom: "ambar" },
  obsoleto: { nome: "Obsoleto", tom: "vermelho" },
} as const;
export type Situacao = keyof typeof SITUACOES;

/** Tira acento e caractere especial para nome de pasta/arquivo no SharePoint (o título com acento fica no cadastro). */
export function nomeSeguro(t: string, max = 80): string {
  return t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ._-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

/**
 * Caminho da versão no SharePoint, a partir do caminho interno
 * "<conta>/documentos/NN/TIPO/CÓDIGO/arquivo.pdf": "NN Setor/TIPO Nome do tipo/CÓDIGO Título/arquivo.pdf".
 */
export function caminhoSharePoint(interno: string, setor: { numero: number; nome: string }, titulo: string): string {
  const partes = interno.split("/");
  const [tipo, codigo, arquivo] = partes.slice(-3);
  const nomeTipo = TIPOS[tipo as Tipo] ?? tipo;
  const pastaSetor = `${String(setor.numero).padStart(2, "0")} ${nomeSeguro(setor.nome, 40)}`;
  const pastaDoc = nomeSeguro(`${codigo} ${titulo}`, 90);
  return `${pastaSetor}/${tipo} ${nomeSeguro(nomeTipo)}/${pastaDoc}/${arquivo}`;
}
