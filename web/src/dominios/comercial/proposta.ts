// Proposta comercial montada no HUB (pedido do Edvaldo, 14/12/2026): dados da proposta, valores de partida,
// pendências, linhas do investimento e os textos institucionais da MDC (quem somos, diferenciais, cultura e
// combinados). O PDF é desenhado em propostaPdf.ts. Funções puras, testadas em proposta.test.ts.
// Textos institucionais: revise aqui quando mudar algo da MDC (uma fonte só para todas as propostas).
import { primeiroDiaDoProximoMes, somarDias } from "@/lib/datas";
import { brl } from "@/lib/formato/moeda";
import { plural } from "@/lib/formato/numero";
import { cnpjValido, soDigitos } from "@/lib/documento";
import { IDENTIDADE_MDC } from "@/lib/identidade";
import { SERVICOS_PADRAO, valorExtenso } from "./crm";
import type { Oportunidade } from "./crm";

/** Outro CNPJ que entra na mesma proposta (grupo econômico, filial), com o honorário dele. */
export interface EmpresaProposta {
  cnpj: string;
  razao_social: string;
  cidade: string;
  uf: string;
  honorario_mensal: number;
}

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
  prazo_documentos: number; // dia do mês para o cliente enviar os documentos
  inicio: string; // AAAA-MM-DD
  validade_dias: number;
  servicos: string[];
  observacoes: string;
  /** Demais CNPJs da proposta (14/12/2026); o principal é o dos campos acima. */
  outras_empresas: EmpresaProposta[];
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
    prazo_documentos: 5,
    inicio: primeiroDiaDoProximoMes(hoje),
    validade_dias: 15,
    servicos: SERVICOS_PADRAO.slice(0, 6),
    observacoes: "",
    outras_empresas: [],
  };
}

/** Soma do honorário de todos os CNPJs da proposta. */
export const honorarioTotal = (d: DadosProposta) =>
  Math.round((d.honorario_mensal + d.outras_empresas.reduce((a, e) => a + (e.honorario_mensal || 0), 0)) * 100) / 100;

/** Todos os CNPJs da proposta, o principal primeiro (para a tabela "Empresas atendidas"). */
export function empresasDaProposta(d: DadosProposta): EmpresaProposta[] {
  return [
    { cnpj: d.cnpj, razao_social: (d.razao_social || d.empresa).trim(), cidade: d.cidade, uf: d.uf, honorario_mensal: d.honorario_mensal },
    ...d.outras_empresas,
  ];
}

export const dataBr = (iso: string) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "");

/** O que falta para gerar a proposta (vazio = pode gerar). */
export function pendenciasProposta(d: DadosProposta): string[] {
  const p: string[] = [];
  if (!d.empresa.trim() && !d.razao_social.trim()) p.push("Informe a empresa.");
  if (!(d.honorario_mensal > 0)) p.push("Informe o honorário mensal.");
  if (!d.servicos.some((s) => s.trim())) p.push("Marque pelo menos um serviço.");
  if (!(d.validade_dias >= 1)) p.push("Informe a validade da proposta em dias.");
  if (!d.inicio) p.push("Informe o início previsto.");
  if (d.taxa_implantacao > 0 && !(d.parcelas_implantacao >= 1)) p.push("Informe em quantas parcelas sai a implantação.");
  const vistos = new Set([soDigitos(d.cnpj)].filter(Boolean));
  d.outras_empresas.forEach((e, k) => {
    const n = `CNPJ adicional ${k + 1}`;
    if (!cnpjValido(e.cnpj)) p.push(`${n}: CNPJ inválido.`);
    else if (vistos.has(soDigitos(e.cnpj))) p.push(`${n}: CNPJ repetido na proposta.`);
    else vistos.add(soDigitos(e.cnpj));
    if (!e.razao_social.trim()) p.push(`${n}: informe a razão social.`);
  });
  return p;
}

export const validadeAte = (d: DadosProposta, hoje: string) => somarDias(hoje, Math.max(1, Math.round(d.validade_dias)));

export interface LinhaInvestimento {
  rotulo: string;
  valor: string;
  detalhe: string;
}

/** Linhas da tabela de investimento; a primeira é sempre o honorário mensal (vai em destaque). */
export function linhasInvestimento(d: DadosProposta): LinhaInvestimento[] {
  const total = honorarioTotal(d);
  const varias = d.outras_empresas.length > 0;
  const l: LinhaInvestimento[] = [
    {
      rotulo: varias ? "Honorário mensal total" : "Honorário mensal",
      valor: brl(total),
      detalhe: `${valorExtenso(total)}; reajuste anual pelo IPCA (IBGE)`,
    },
  ];
  if (d.funcionarios_incluidos > 0)
    l.push({
      rotulo: "Departamento pessoal",
      valor: `até ${plural(d.funcionarios_incluidos, "funcionário", "funcionários")}`,
      detalhe: "incluídos no honorário mensal",
    });
  if (d.valor_funcionario_adicional > 0)
    l.push({
      rotulo: d.funcionarios_incluidos > 0 ? "Funcionário adicional" : "Por funcionário",
      valor: `${brl(d.valor_funcionario_adicional)}/mês`,
      detalhe: d.funcionarios_incluidos > 0 ? "por funcionário acima do incluído" : "folha, eSocial e encargos de cada funcionário",
    });
  if (d.taxa_implantacao > 0) {
    const n = Math.max(1, Math.round(d.parcelas_implantacao));
    l.push({
      rotulo: "Implantação",
      valor: brl(d.taxa_implantacao),
      detalhe: n > 1 ? `em ${n} parcelas de ${brl(Math.round((d.taxa_implantacao / n) * 100) / 100)}` : "em parcela única",
    });
  }
  l.push({
    rotulo: "13º honorário",
    valor: d.decimo_terceiro ? brl(total) : "não cobrado",
    detalhe: d.decimo_terceiro ? "em dezembro, pelo fechamento anual e obrigações do exercício" : "sem cobrança adicional em dezembro",
  });
  return l;
}

/** Textos institucionais da proposta (fonte: qualificações da MDC). */
export const APRESENTACAO_MDC = {
  quemSomos: [
    `A ${IDENTIDADE_MDC.nomeComercial}, de ${IDENTIDADE_MDC.cidadeUf}, presta assessoria contábil, tributária e de gestão financeira a indústrias, prestadores de serviço e grupos empresariais em São Paulo, Minas Gerais e outros estados.`,
    `Sob a direção do contador ${IDENTIDADE_MDC.responsavelTecnico.nome} (CRC ${IDENTIDADE_MDC.responsavelTecnico.crc}), combinamos planejamento tributário ativo, recuperação de créditos e tecnologia própria para que cada decisão da sua empresa seja tomada com cálculo e base legal.`,
  ],
  areas: [
    { titulo: "Contábil", texto: "Escrituração, balancetes, demonstrações e controladoria" },
    { titulo: "Fiscal e tributário", texto: "Apurações, obrigações, regimes e planejamento" },
    { titulo: "Pessoal", texto: "Folha, eSocial, férias, rescisões e encargos" },
    { titulo: "Gestão financeira", texto: "BI, fluxo de caixa e indicadores do negócio" },
  ],
  diferenciais: [
    { titulo: "Planejamento tributário ativo", texto: "Comparamos regimes, simulamos os cenários da Reforma Tributária para 2027 e antecipamos as mudanças da lei antes que virem custo." },
    { titulo: "Recuperação de créditos", texto: "Processo estruturado para revisar a apuração, retificar as declarações e compensar o que foi pago a mais." },
    { titulo: "Tecnologia própria", texto: "Sistemas e BI desenvolvidos pela MDC, com Portal do Cliente para acompanhar rotinas e documentos em tempo real." },
    { titulo: "Fundamentação", texto: "Todo número entregue vem com o cálculo de origem e a base legal. Sem tese solta." },
    { titulo: "Atendimento de perto", texto: "O sócio participa diretamente das decisões tributárias da sua empresa." },
    { titulo: "Experiência em vários estados", texto: "Indústria, serviços, logística e grupos com filiais em SP, MG, AM, RJ, PR, SC e RS, incluindo regimes especiais de ICMS." },
  ],
  // pedido do Edvaldo (14/12/2026): detalhar o BI, o Portal do Cliente e o acompanhamento das rotinas
  tecnologia: [
    {
      titulo: "BI de Gestão",
      texto: "Os números da sua empresa em painéis, atualizados a cada fechamento, para decidir com base no resultado e no caixa.",
      itens: [
        "DRE gerencial com a cascata da receita ao resultado",
        "Fluxo de caixa (DFC) e resultado × caixa, mês a mês e acumulado",
        "Indicadores de margem, endividamento e liquidez",
        "Orçado × realizado e comparativo entre períodos",
        "Consolidação de grupos, com as operações entre empresas eliminadas",
        "Parecer técnico do mês, com exportação em PDF e Excel",
      ],
    },
    {
      titulo: "Portal do Cliente",
      texto: "Um acesso para cada pessoa da sua empresa, no computador ou no celular, com tudo o que a MDC faz por vocês.",
      itens: [
        "Rotinas do mês a fazer, em andamento e entregues, por área",
        "Documentos por área e competência: guias, folha, apurações, balancetes",
        "Protocolo de cada entrega: quem entregou, quando e quem já viu",
        "Aviso por e-mail e WhatsApp a cada documento novo",
        "Demonstrativos mensais (balancete, balanço e DRE) com parecer",
        "Histórico guardado para consulta a qualquer momento",
      ],
    },
  ],
  experiencia: [
    {
      titulo: "Importação e exportação",
      texto: "Tributação das operações de comércio exterior, ICMS e créditos na importação, imunidades e créditos na exportação.",
    },
    {
      titulo: "Legislação de vários estados",
      texto: "ICMS de SP, MG, AM, RJ, PR, SC e RS: substituição tributária, DIFAL, benefícios fiscais e regimes especiais.",
    },
    {
      titulo: "Auditoria e revisão",
      texto: "Auditoria contábil e fiscal, revisão de apurações, obrigações e créditos, com parecer e plano de ação.",
    },
  ],
  cultura: [
    { titulo: "Prazo é compromisso", texto: "Calendário de obrigações e guias enviado com antecedência. Nenhuma entrega fica para a última hora." },
    { titulo: "Transparência", texto: "No Portal do Cliente você vê o que está a fazer, em andamento e entregue, com protocolo de quem entregou e quando." },
    { titulo: "Linguagem clara", texto: "Explicamos o impacto de cada obrigação e de cada mudança na sua empresa, de forma direta e sem jargão." },
    { titulo: "Sigilo e proteção de dados", texto: "Informações tratadas com acesso restrito e registro, conforme a LGPD." },
  ],
  combinados: (d: DadosProposta) => [
    `Documentos do mês enviados pela sua empresa até o dia ${d.prazo_documentos} do mês seguinte`,
    "Guias e relatórios entregues pelo Portal do Cliente, com aviso por e-mail e WhatsApp",
    "Atendimento por WhatsApp, e-mail e reuniões agendadas com o responsável de cada área",
    "Mudanças de lei que afetam a sua empresa comunicadas por nós, sem você precisar perguntar",
  ],
  passos: (d: DadosProposta) => [
    { titulo: "De acordo", texto: "Aprovação desta proposta" },
    { titulo: "Contrato", texto: "Assinatura e envio dos documentos e acessos" },
    { titulo: "Implantação", texto: `Início dos serviços em ${dataBr(d.inicio)}` },
  ],
};
