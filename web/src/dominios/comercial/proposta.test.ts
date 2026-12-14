// Testes da proposta comercial montada no HUB (pendências, validade, investimento e PDF).
import { describe, expect, it } from "vitest";
import { APRESENTACAO_MDC, empresasDaProposta, honorarioTotal, linhasInvestimento, pendenciasProposta, propostaInicial, validadeAte } from "./proposta";
import { gerarPropostaPdf } from "./propostaPdf";

const HOJE = "2026-12-14";

describe("proposta comercial", () => {
  it("começa com os padrões da MDC e início no mês seguinte", () => {
    const d = propostaInicial(HOJE);
    expect(d.inicio).toBe("2027-01-01");
    expect(d.validade_dias).toBe(15);
    expect(d.prazo_documentos).toBe(5);
    expect(d.servicos.length).toBe(6);
    expect(validadeAte(d, HOJE)).toBe("2026-12-29");
  });

  it("aponta o que falta antes de gerar", () => {
    const d = propostaInicial(HOJE);
    expect(pendenciasProposta(d)).toEqual(["Informe a empresa.", "Informe o honorário mensal."]);
    expect(pendenciasProposta({ ...d, empresa: "Acme", honorario_mensal: 1500 })).toEqual([]);
  });

  it("monta o investimento com honorário em primeiro e só as linhas usadas", () => {
    const base = { ...propostaInicial(HOJE), empresa: "Acme", honorario_mensal: 1500 };
    const so = linhasInvestimento({ ...base, decimo_terceiro: false });
    expect(so.map((l) => l.rotulo)).toEqual(["Honorário mensal", "13º honorário"]);
    expect(so[0].detalhe).toContain("mil e quinhentos reais");
    expect(so[1].valor).toBe("não cobrado");
    const tudo = linhasInvestimento({ ...base, funcionarios_incluidos: 5, valor_funcionario_adicional: 40, taxa_implantacao: 3000, parcelas_implantacao: 3 });
    expect(tudo.map((l) => l.rotulo)).toEqual(["Honorário mensal", "Departamento pessoal", "Funcionário adicional", "Implantação", "13º honorário"]);
    expect(tudo[1].valor).toBe("até 5 funcionários");
    expect(tudo[3].detalhe).toMatch(/em 3 parcelas de R\$\s1\.000,00/);
  });

  it("leva o prazo dos documentos e o início para os combinados e passos", () => {
    const d = { ...propostaInicial(HOJE), prazo_documentos: 7 };
    expect(APRESENTACAO_MDC.combinados(d)[0]).toContain("até o dia 7");
    expect(APRESENTACAO_MDC.passos(d)[2].texto).toContain("01/01/2027");
  });

  it("soma os demais CNPJs e confere CNPJ inválido, repetido e sem razão social", () => {
    const d = {
      ...propostaInicial(HOJE),
      empresa: "Acme",
      cnpj: "11.222.333/0001-81",
      honorario_mensal: 1500,
      outras_empresas: [
        { cnpj: "11.222.333/0002-62", razao_social: "ACME FILIAL", cidade: "", uf: "MG", honorario_mensal: 800 },
        { cnpj: "11.222.333/0001-81", razao_social: "", cidade: "", uf: "", honorario_mensal: 0 },
        { cnpj: "123", razao_social: "X", cidade: "", uf: "", honorario_mensal: 0 },
      ],
    };
    expect(honorarioTotal(d)).toBe(2300);
    expect(linhasInvestimento(d)[0].rotulo).toBe("Honorário mensal total");
    expect(pendenciasProposta(d)).toEqual([
      "CNPJ adicional 2: CNPJ repetido na proposta.",
      "CNPJ adicional 2: informe a razão social.",
      "CNPJ adicional 3: CNPJ inválido.",
    ]);
    expect(empresasDaProposta(d).map((e) => e.honorario_mensal)).toEqual([1500, 800, 0, 0]);
  });

  it("gera o PDF (capa + páginas internas)", async () => {
    const d = {
      ...propostaInicial(HOJE),
      empresa: "Acme",
      razao_social: "ACME LTDA",
      honorario_mensal: 1500,
      observacoes: "Teste.",
      outras_empresas: [{ cnpj: "11.222.333/0002-62", razao_social: "ACME FILIAL", cidade: "Extrema", uf: "MG", honorario_mensal: 800 }],
    };
    const bytes = await gerarPropostaPdf(d, HOJE, null);
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  });
});
