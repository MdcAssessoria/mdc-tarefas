// Ida e volta: gera a proposta com o propostaPdf e lê de volta com o lerPropostaPdf (os dados têm de voltar iguais).
import { describe, expect, it } from "vitest";
import { dadosDaPropostaPdf, trechosDoPdf } from "./lerPropostaPdf";
import { propostaInicial } from "./proposta";
import type { DadosProposta } from "./proposta";
import { gerarPropostaPdf } from "./propostaPdf";

const HOJE = "2026-12-14";

async function idaEVolta(d: DadosProposta) {
  return dadosDaPropostaPdf(await trechosDoPdf(await gerarPropostaPdf(d, HOJE, null)));
}

describe("ler a proposta do PDF", () => {
  it("devolve os dados de uma proposta completa (vários CNPJs, consultoria e êxito)", async () => {
    const d: DadosProposta = {
      ...propostaInicial(HOJE),
      empresa: "V. S. DE LIMA & CIA LTDA.",
      razao_social: "V. S. DE LIMA & CIA LTDA.",
      cnpj: "10.378.376/0001-98",
      contato: "Hugo Herbst",
      honorario_mensal: 4500,
      vencimento_dia: 15,
      funcionarios_incluidos: 40,
      valor_funcionario_adicional: 45,
      taxa_implantacao: 3000,
      parcelas_implantacao: 3,
      decimo_terceiro: false,
      prazo_documentos: 7,
      validade_dias: 20,
      servicos: [
        "Escrituração contábil e fiscal mensal com conciliação de todas as contas patrimoniais e de resultado do período",
        "Folha de pagamento",
      ],
      observacoes: "Inclui a regularização do eSocial de 2026.",
      outras_empresas: [
        { cnpj: "10.378.376/0002-79", razao_social: "V. S. DE LIMA & CIA LTDA. FILIAL", cidade: "Extrema", uf: "MG", honorario_mensal: 1500 },
        { cnpj: "50.849.915/0001-44", razao_social: "PO KOLT LTDA", cidade: "Atibaia", uf: "SP", honorario_mensal: 0 },
      ],
      consultoria_ativa: true,
      consultoria_valor: 5000,
      consultoria_horas: 8,
      revisao_ativa: true,
      exito_percentual: 18,
      exito_meses_reducao: 10,
      exito_meses_cauda: 20,
    };
    const lido = await idaEVolta(d);
    const { email: _e, whatsapp: _w, cidade: _c, uf: _u, ...esperado } = d;
    expect(lido).toEqual(esperado);
  });

  it("proposta simples: sem tabela de empresas, o honorário é o destaque", async () => {
    const d = { ...propostaInicial(HOJE), empresa: "ACME LTDA", razao_social: "ACME LTDA", honorario_mensal: 1850 };
    const lido = await idaEVolta(d);
    expect(lido?.honorario_mensal).toBe(1850);
    expect(lido?.outras_empresas).toEqual([]);
    expect(lido?.consultoria_ativa).toBe(false);
    expect(lido?.revisao_ativa).toBe(false);
    expect(lido?.servicos).toEqual(d.servicos);
  });

  it("proposta só de revisão tributária (sem honorário contábil) gera e volta", async () => {
    const d = {
      ...propostaInicial(HOJE),
      empresa: "ACME LTDA",
      razao_social: "ACME LTDA",
      honorario_mensal: 0,
      revisao_ativa: true,
      exito_percentual: 20,
      outras_empresas: [{ cnpj: "11.222.333/0002-62", razao_social: "ACME FILIAL", cidade: "", uf: "", honorario_mensal: 0 }],
    };
    const { linhasInvestimento, pendenciasProposta } = await import("./proposta");
    expect(pendenciasProposta(d)).toEqual([]);
    expect(linhasInvestimento(d)).toEqual([
      { rotulo: "Honorários de êxito", valor: "20%", detalhe: "sobre o que for efetivamente aproveitado; sem resultado, sem cobrança" },
    ]);
    const lido = await idaEVolta(d);
    expect(lido?.revisao_ativa).toBe(true);
    expect(lido?.exito_percentual).toBe(20);
    expect(lido?.honorario_mensal).toBe(0);
    expect(lido?.servicos).toEqual([]);
    expect(lido?.outras_empresas?.length).toBe(1);
  });

  it("PDF que não é proposta do HUB devolve null", async () => {
    expect(dadosDaPropostaPdf([{ pag: 0, x: 0, y: 0, tam: 10, negrito: false, t: "Outro documento" }])).toBeNull();
  });
});
