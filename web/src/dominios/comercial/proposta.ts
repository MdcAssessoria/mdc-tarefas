// Proposta comercial montada no HUB (pedido do Edvaldo, 14/12/2026): honorários, serviços, implantação, início e
// validade viram um texto no papel timbrado da MDC (mesmo layout do contrato, contratoPdf.ts) e o PDF é anexado à
// oportunidade como proposta; ao baixar, sai assinado pela MDC (Função proposta-pdf). Serve para a "Proposta direta"
// (empresa nova, já entra no funil em Proposta) e para a oportunidade que já está no funil. Funções puras, testadas.
import { primeiroDiaDoProximoMes, somarDias } from "@/lib/datas";
import { brl } from "@/lib/formato/moeda";
import { plural } from "@/lib/formato/numero";
import { IDENTIDADE_MDC } from "@/lib/identidade";
import { SERVICOS_PADRAO, valorExtenso } from "./crm";
import type { Oportunidade } from "./crm";

export interface DadosProposta {
  empresa: string; // nome pelo qual a empresa é conhecida (funil)
  razao_social: string;
  cnpj: string;
  contato: string;
  email: string;
  whatsapp: string;
  cidade: string;
  uf: string;
  honorario_mensal: number;
  vencimento_dia: number;
  funcionarios_incluidos: number;
  valor_funcionario_adicional: number;
  taxa_implantacao: number;
  parcelas_implantacao: number;
  decimo_terceiro: boolean;
  inicio: string; // AAAA-MM-DD
  validade_dias: number;
  servicos: string[];
  observacoes: string;
}

/** Valores de partida: os da oportunidade (quando já existe) e os padrões da MDC. */
export function propostaInicial(hoje: string, o?: Oportunidade | null): DadosProposta {
  return {
    empresa: o?.empresa ?? "",
    razao_social: o?.razao_social ?? o?.empresa ?? "",
    cnpj: o?.cnpj ?? "",
    contato: o?.contato_nome ?? "",
    email: o?.email ?? "",
    whatsapp: o?.whatsapp ?? "",
    cidade: o?.cidade ?? "",
    uf: o?.uf ?? "SP",
    honorario_mensal: o?.valor_mensal ?? 0,
    vencimento_dia: 10,
    funcionarios_incluidos: 0,
    valor_funcionario_adicional: 0,
    taxa_implantacao: 0,
    parcelas_implantacao: 1,
    decimo_terceiro: true,
    inicio: primeiroDiaDoProximoMes(hoje),
    validade_dias: 15,
    servicos: SERVICOS_PADRAO.slice(0, 6),
    observacoes: "",
  };
}

const dataBr = (iso: string) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "");
const dataExtenso = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** O que falta para gerar a proposta (vazio = pode gerar). */
export function pendenciasProposta(d: DadosProposta): string[] {
  const p: string[] = [];
  if (!d.empresa.trim() && !d.razao_social.trim()) p.push("Informe a empresa.");
  if (!(d.honorario_mensal > 0)) p.push("Informe o honorário mensal.");
  if (!d.servicos.some((s) => s.trim())) p.push("Marque pelo menos um serviço.");
  if (!(d.validade_dias >= 1)) p.push("Informe a validade da proposta em dias.");
  if (!d.inicio) p.push("Informe o início previsto.");
  if (d.taxa_implantacao > 0 && !(d.parcelas_implantacao >= 1)) p.push("Informe em quantas parcelas sai a implantação.");
  return p;
}

export const validadeAte = (d: DadosProposta, hoje: string) => somarDias(hoje, Math.max(1, Math.round(d.validade_dias)));

/** Texto da proposta no markdown simples que o contratoPdf desenha (# título, ## seção, - item, **negrito**). */
export function textoProposta(d: DadosProposta, hoje: string): string {
  const nome = (d.razao_social || d.empresa).trim();
  const doc = d.cnpj.trim() ? ` (CNPJ ${d.cnpj.trim()})` : "";
  const contato = d.contato.trim() ? `, aos cuidados de **${d.contato.trim()}.**` : ".";
  const v = (x: number) => `**${brl(x)}** (${valorExtenso(x)})`;
  const l: string[] = [
    "# Proposta de prestação de serviços contábeis",
    "",
    `Preparada para **${nome}**${doc}${contato} Abaixo, o escopo dos serviços e as condições comerciais da ${IDENTIDADE_MDC.nomeComercial}.`,
    "",
    "## 1. Serviços incluídos",
    ...d.servicos.filter((s) => s.trim()).map((s) => `- ${s.trim()}`),
    "",
    "## 2. Investimento",
    `- Honorário mensal de ${v(d.honorario_mensal)}, com vencimento todo dia ${d.vencimento_dia} do mês seguinte ao da prestação dos serviços e reajuste anual pelo IPCA (IBGE).`,
  ];
  if (d.funcionarios_incluidos > 0)
    l.push(
      `- O honorário inclui o departamento pessoal de até **${plural(d.funcionarios_incluidos, "funcionário", "funcionários")}**` +
        (d.valor_funcionario_adicional > 0 ? ` e cada funcionário adicional acrescenta **${brl(d.valor_funcionario_adicional)}** por mês.` : " no mês."),
    );
  else if (d.valor_funcionario_adicional > 0)
    l.push(`- Departamento pessoal: **${brl(d.valor_funcionario_adicional)}** por funcionário ao mês.`);
  if (d.taxa_implantacao > 0) {
    const n = Math.max(1, Math.round(d.parcelas_implantacao));
    l.push(
      `- Taxa de implantação de ${v(d.taxa_implantacao)}` +
        (n > 1 ? `, em ${n} parcelas de **${brl(Math.round((d.taxa_implantacao / n) * 100) / 100)}** cada.` : ", em parcela única."),
    );
  }
  if (d.decimo_terceiro) l.push("- Em dezembro é cobrado o 13º honorário, no mesmo valor do honorário mensal.");
  l.push("", "## 3. Início e validade");
  l.push(`- Início previsto dos serviços em **${dataBr(d.inicio)}**`);
  l.push(`- Esta proposta vale até **${dataBr(validadeAte(d, hoje))}**`);
  if (d.observacoes.trim()) {
    l.push("", "## 4. Observações");
    for (const p of d.observacoes.split("\n").map((s) => s.trim()).filter(Boolean)) l.push(p, "");
  }
  l.push("", `## ${d.observacoes.trim() ? 5 : 4}. Próximos passos`);
  l.push(
    "Com o de acordo desta proposta, enviamos o contrato de prestação de serviços para assinatura e iniciamos a implantação, com a lista de documentos e acessos necessários.",
    "",
    `${IDENTIDADE_MDC.cidadeUf}, ${dataExtenso(hoje)}.`,
  );
  return l.join("\n");
}
