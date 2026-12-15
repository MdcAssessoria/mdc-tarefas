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
  // serviços adicionais (14/12/2026): consultoria de planejamento e gestão (mensal) e revisão tributária (êxito)
  consultoria_ativa: boolean;
  consultoria_valor: number;
  consultoria_horas: number; // horas por semana
  revisao_ativa: boolean;
  exito_percentual: number;
  exito_meses_reducao: number; // meses de redução de carga que entram no êxito
  exito_meses_cauda: number; // meses após o fim do contrato em que o êxito continua devido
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
    consultoria_ativa: false,
    consultoria_valor: 0,
    consultoria_horas: 8,
    revisao_ativa: false,
    exito_percentual: 15,
    exito_meses_reducao: 12,
    exito_meses_cauda: 24,
  };
}

/** Investimento mensal: assessoria contábil de todos os CNPJs + consultoria, quando contratada. */
export const investimentoMensal = (d: DadosProposta) =>
  Math.round((honorarioTotal(d) + (d.consultoria_ativa ? d.consultoria_valor : 0)) * 100) / 100;

/**
 * Dados salvos de uma versão (142) com os padrões de hoje para o que não existia quando ela foi gravada; o início
 * e a validade recomeçam a contar de hoje se o início já passou (proposta revisada é proposta nova para o cliente).
 */
export function propostaSalva(hoje: string, salvo: Partial<DadosProposta>): DadosProposta {
  const base = propostaInicial(hoje);
  const d = { ...base, ...salvo, outras_empresas: salvo.outras_empresas ?? [], servicos: salvo.servicos ?? base.servicos };
  if (!d.inicio || d.inicio <= hoje) d.inicio = base.inicio;
  return d;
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
/** Há assessoria contábil na proposta (honorário em algum CNPJ)? Sem ela, a proposta é só de serviços adicionais. */
export const temContabil = (d: DadosProposta) => honorarioTotal(d) > 0;

export function pendenciasProposta(d: DadosProposta): string[] {
  const p: string[] = [];
  if (!d.empresa.trim() && !d.razao_social.trim()) p.push("Informe a empresa.");
  // 15/12/2026: proposta só de serviço adicional (ex.: revisão tributária por êxito) não precisa de honorário contábil
  if (temContabil(d)) {
    if (!d.servicos.some((s) => s.trim())) p.push("Marque pelo menos um serviço.");
  } else if (!d.consultoria_ativa && !d.revisao_ativa)
    p.push("Informe o honorário mensal ou marque um serviço adicional (consultoria ou revisão tributária).");
  if (!(d.validade_dias >= 1)) p.push("Informe a validade da proposta em dias.");
  if (!d.inicio) p.push("Informe o início previsto.");
  if (d.taxa_implantacao > 0 && !(d.parcelas_implantacao >= 1)) p.push("Informe em quantas parcelas sai a implantação.");
  if (d.consultoria_ativa && !(d.consultoria_valor > 0)) p.push("Informe o valor mensal da consultoria de planejamento e gestão.");
  if (d.revisao_ativa && !(d.exito_percentual > 0 && d.exito_percentual <= 50))
    p.push("Informe o percentual de êxito da revisão tributária (até 50%).");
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
  const mensal = investimentoMensal(d);
  const exito = `${String(d.exito_percentual).replace(".", ",")}%`;
  // só revisão tributária: o destaque é o percentual de êxito, sem valor mensal
  if (!(mensal > 0) && d.revisao_ativa)
    return [
      { rotulo: "Honorários de êxito", valor: exito, detalhe: "sobre o que for efetivamente aproveitado; sem resultado, sem cobrança" },
    ];
  const l: LinhaInvestimento[] = [
    {
      rotulo: d.consultoria_ativa ? "Investimento mensal total" : varias ? "Honorário mensal total" : "Honorário mensal",
      valor: brl(mensal),
      detalhe: `${valorExtenso(mensal)}; reajuste anual pelo IPCA (IBGE)`,
    },
  ];
  if (d.consultoria_ativa && total > 0) {
    l.push({
      rotulo: "Assessoria contábil",
      valor: `${brl(total)}/mês`,
      detalhe: varias ? "todos os CNPJs relacionados" : "contábil, fiscal e pessoal",
    });
  }
  if (d.consultoria_ativa)
    l.push({
      rotulo: "Planejamento e gestão",
      valor: `${brl(d.consultoria_valor)}/mês`,
      detalhe:
        d.consultoria_horas > 0 ? `consultoria, cerca de ${plural(d.consultoria_horas, "hora", "horas")} por semana` : "consultoria mensal",
    });
  if (d.funcionarios_incluidos > 0 && total > 0)
    l.push({
      rotulo: "Departamento pessoal",
      valor: `até ${plural(d.funcionarios_incluidos, "funcionário", "funcionários")}`,
      detalhe: "incluídos no honorário mensal",
    });
  if (d.valor_funcionario_adicional > 0 && total > 0)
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
  if (d.revisao_ativa)
    l.push({
      rotulo: "Revisão tributária",
      valor: `${exito} de êxito`,
      detalhe: "só sobre o que for efetivamente aproveitado; sem resultado, sem cobrança",
    });
  if (total > 0)
    l.push({
      rotulo: "13º honorário",
      valor: d.decimo_terceiro ? brl(total) : "não cobrado",
      detalhe: d.decimo_terceiro
        ? `em dezembro, pelo fechamento anual e obrigações do exercício${d.consultoria_ativa ? " (só da assessoria contábil)" : ""}`
        : "sem cobrança adicional em dezembro",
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
    {
      titulo: "Planejamento tributário ativo",
      texto:
        "Comparamos regimes, simulamos os cenários da Reforma Tributária para 2027 e antecipamos as mudanças da lei antes que virem custo.",
    },
    {
      titulo: "Recuperação de créditos",
      texto: "Processo estruturado para revisar a apuração, retificar as declarações e compensar o que foi pago a mais.",
    },
    {
      titulo: "Tecnologia própria",
      texto: "Sistemas e BI desenvolvidos pela MDC, com Portal do Cliente para acompanhar rotinas e documentos em tempo real.",
    },
    { titulo: "Fundamentação", texto: "Todo número entregue vem com o cálculo de origem e a base legal. Sem tese solta." },
    { titulo: "Atendimento de perto", texto: "O sócio participa diretamente das decisões tributárias da sua empresa." },
    {
      titulo: "Experiência em vários estados",
      texto: "Indústria, serviços, logística e grupos com filiais em SP, MG, AM, RJ, PR, SC e RS, incluindo regimes especiais de ICMS.",
    },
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
    {
      titulo: "Prazo é compromisso",
      texto: "Calendário de obrigações e guias enviado com antecedência. Nenhuma entrega fica para a última hora.",
    },
    {
      titulo: "Transparência",
      texto: "No Portal do Cliente você vê o que está a fazer, em andamento e entregue, com protocolo de quem entregou e quando.",
    },
    {
      titulo: "Linguagem clara",
      texto: "Explicamos o impacto de cada obrigação e de cada mudança na sua empresa, de forma direta e sem jargão.",
    },
    { titulo: "Sigilo e proteção de dados", texto: "Informações tratadas com acesso restrito e registro, conforme a LGPD." },
  ],
  combinados: (d: DadosProposta) => [
    `Documentos do mês enviados pela sua empresa até o dia ${d.prazo_documentos} do mês seguinte`,
    "Guias e relatórios entregues pelo Portal do Cliente, com aviso por e-mail e WhatsApp",
    "Atendimento por WhatsApp, e-mail e reuniões agendadas com o responsável de cada área",
    "Mudanças de lei que afetam a sua empresa comunicadas por nós, sem você precisar perguntar",
  ],
  // serviços adicionais, em versão resumida (base: texto do Edvaldo de 14/12/2026)
  consultoria: [
    {
      titulo: "Planejamento fiscal",
      itens: [
        "Simulação anual do regime por CNPJ, já com a transição para CBS e IBS a partir de 2027",
        "Mapa de créditos de PIS/Cofins (STJ, Tema 779), ICMS e IPI, incluindo CIAP e energia",
        "Remuneração dos sócios: pró-labore, lucros e JCP",
        "Calendário tributário com a projeção dos desembolsos no caixa",
      ],
    },
    {
      titulo: "Planejamento contábil",
      itens: [
        "Plano de contas e centros de custo por estabelecimento",
        "Custos integrados à escrituração e valorização do estoque",
        "CPC 16, 25 e 27 aplicados, com conciliação mensal",
        "Fechamento mensal com checklist e responsável por etapa",
      ],
    },
    {
      titulo: "Gestão da empresa",
      itens: [
        "Orçamento anual com o realizado × orçado mês a mês",
        "DRE gerencial com margem de contribuição, ponto de equilíbrio e EBITDA",
        "Fluxo de caixa projetado e capital de giro",
        "Reunião mensal com a direção e plano de ação",
      ],
    },
  ],
  revisao: [
    {
      titulo: "1. Auditoria de conformidade",
      itens: [
        "Situação fiscal de todos os CNPJs (e-CAC, PGFN, SEFAZ e município)",
        "Cruzamento XML × EFD ICMS/IPI × EFD-Contribuições × ECD/ECF × DCTFWeb × eSocial",
        "Conferência de saldos, obrigações entregues e folha",
      ],
    },
    {
      titulo: "2. Revisão dos últimos 5 anos",
      itens: [
        "Tributos pagos a maior e créditos não aproveitados (CTN, art. 168; Lei 9.430/96, art. 74)",
        "Classificação fiscal (NCM, CFOP, CST) e reflexos nas alíquotas",
        "Teses controvertidas só com o grau de risco e a sua aprovação por escrito",
      ],
    },
    {
      titulo: "Entregas",
      itens: [
        "Relatório de achados por risco, com valor e base legal",
        "Parecer com oportunidades e passivos",
        "Plano de correção e de recuperação por prioridade",
      ],
    },
  ],
  exito: (d: DadosProposta) => ({
    gera: [
      "Crédito compensado (DCTFWeb ou PER/DCOMP) ou aproveitado na escrituração",
      "Restituição ou ressarcimento efetivamente recebido",
      `Redução do tributo corrente nos ${d.exito_meses_reducao} meses seguintes à implantação`,
      "Cobrado à medida do aproveitamento, nunca antecipado sobre o valor identificado",
    ],
    naoGera: [
      "Sem resultado, não há cobrança",
      "Passivos encontrados não geram êxito: a regularização é orçada à parte, com denúncia espontânea quando couber (CTN, art. 138)",
      "Teses judiciais só pelo jurídico parceiro, com êxito após o trânsito em julgado e a efetiva utilização",
    ],
    notas: [
      "Glosa ou não homologação: a MDC faz a defesa administrativa sem custo adicional e devolve ou abate o honorário da parte glosada em definitivo (Lei 9.430/96, art. 74, §5º; a multa isolada de 50% foi afastada pelo STF, Tema 736).",
      `Fim do contrato: o êxito continua devido sobre créditos identificados pela MDC e aproveitados em até ${d.exito_meses_cauda} meses.`,
    ],
  }),
  passos: (d: DadosProposta) => [
    { titulo: "De acordo", texto: "Aprovação desta proposta" },
    { titulo: "Contrato", texto: "Assinatura e envio dos documentos e acessos" },
    { titulo: "Implantação", texto: `Início dos serviços em ${dataBr(d.inicio)}` },
  ],
};
