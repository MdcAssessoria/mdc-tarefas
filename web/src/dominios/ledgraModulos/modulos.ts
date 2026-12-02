// Módulos do Ledgra no HUB (migração 126): o que cada botão abre e a regra do endereço que o Ledgra devolve. A entrada
// é feita pela Função ledgra-entrar; quem decide o que a pessoa vê lá dentro é o Ledgra (licença e acesso do e-mail).
import type { NomeIcone } from "@/components/ui/Icone";

export type ModuloLedgra = "xml" | "auditor" | "legislacao" | "varredura" | "raiox" | "entrega" | "integracoes" | "cofre" | "prisma";

export const MODULOS_LEDGRA: { chave: ModuloLedgra; nome: string; descricao: string; icone: NomeIcone }[] = [
  {
    chave: "xml",
    nome: "Ledgra XML",
    descricao: "Notas fiscais (NF-e, CT-e e NFS-e) dos clientes captadas da SEFAZ, guardadas e conferidas.",
    icone: "arquivo",
  },
  {
    chave: "auditor",
    nome: "Ledgra Auditor",
    descricao: "Auditoria de SPED, conferência fiscal, recuperação de créditos e agenda de obrigações.",
    icone: "escudo",
  },
  {
    chave: "legislacao",
    nome: "Ledgra Legislação",
    descricao: "Legislação federal, estadual e municipal, NCM/TIPI, tabelas de ICMS e respostas a consulta.",
    icone: "documento",
  },
  {
    chave: "varredura",
    nome: "Ledgra Varredura",
    descricao: "Confere na Receita o que cada cliente entregou e pagou e avisa o que falta.",
    icone: "busca",
  },
  // 127 (28/11/2026): os demais módulos avulsos também entram direto
  {
    chave: "raiox",
    nome: "Ledgra Raio-X",
    descricao: "Diagnóstico tributário com os dados oficiais da Receita: o que a empresa paga hoje e com a reforma.",
    icone: "grafico",
  },
  {
    chave: "entrega",
    nome: "Ledgra Entrega",
    descricao: "Agenda das obrigações, recibos, guias e arquivos entregues de cada empresa.",
    icone: "calendario",
  },
  {
    chave: "integracoes",
    nome: "Ledgra Integrações",
    descricao: "Traz os dados de outros sistemas (Domínio, SAP Business One) para o Ledgra.",
    icone: "transferir",
  },
  {
    chave: "cofre",
    nome: "Ledgra Cofre",
    descricao: "Senhas de portais, procurações e certificados digitais dos clientes, com registro de cada acesso.",
    icone: "caixa",
  },
  // 132 (01/12/2026): Ledgra Prisma, só a equipe MDC (o Ledgra confere)
  {
    chave: "prisma",
    nome: "Ledgra Prisma",
    descricao: "Auditoria externa, valuation e diagnóstico das empresas, com o checklist de documentos do cliente.",
    icone: "grafico",
  },
];

/** Só endereço do próprio Ledgra (https) com a página de entrada; o resto é recusado antes de abrir a aba. */
export function enderecoValido(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)ledgra\.com\.br$/.test(u.hostname) && u.pathname === "/entrar-hub" && !!u.hash;
  } catch {
    return false;
  }
}

// 134 (02/12/2026): o HUB é o cadastro mestre da Equipe MDC no Ledgra. Além dos botões acima, a pessoa ganha as áreas
// de trabalho dentro do Ledgra e, com o Cofre, o nível (sem gestor: só as senhas dos clientes da carteira).
export const AREAS_LEDGRA: { chave: "contabil" | "fiscal" | "dp"; nome: string; descricao: string; icone: NomeIcone }[] = [
  { chave: "contabil", nome: "Contabilidade", descricao: "Gerar, ajustar, aprovar e fechar; exportar ao Domínio.", icone: "grafico" },
  { chave: "fiscal", nome: "Fiscal", descricao: "Notas, apurações, obrigações e configurações fiscais.", icone: "documento" },
  { chave: "dp", nome: "Departamento Pessoal", descricao: "Folha, férias, rescisões e eSocial.", icone: "pessoas" },
];
export const GESTOR_COFRE = "cofre_gestor";
