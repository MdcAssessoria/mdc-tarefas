// Testes da proposta comercial montada no HUB (texto, validade e pendências).
import { describe, expect, it } from "vitest";
import { pendenciasProposta, propostaInicial, textoProposta, validadeAte } from "./proposta";

const HOJE = "2026-12-14";

describe("proposta comercial", () => {
  it("começa com os padrões da MDC e início no mês seguinte", () => {
    const d = propostaInicial(HOJE);
    expect(d.inicio).toBe("2027-01-01");
    expect(d.validade_dias).toBe(15);
    expect(d.servicos.length).toBe(6);
  });

  it("aponta o que falta antes de gerar", () => {
    const d = propostaInicial(HOJE);
    expect(pendenciasProposta(d)).toEqual(["Informe a empresa.", "Informe o honorário mensal."]);
    expect(pendenciasProposta({ ...d, empresa: "Acme", honorario_mensal: 1500 })).toEqual([]);
  });

  it("monta o texto com valores, implantação, funcionários e validade", () => {
    const d = {
      ...propostaInicial(HOJE),
      empresa: "Acme",
      razao_social: "ACME COMERCIO LTDA",
      cnpj: "11.222.333/0001-81",
      contato: "Maria",
      honorario_mensal: 1500,
      funcionarios_incluidos: 5,
      valor_funcionario_adicional: 40,
      taxa_implantacao: 3000,
      parcelas_implantacao: 3,
      observacoes: "Inclui a regularização do eSocial de 2026.",
    };
    const t = textoProposta(d, HOJE);
    expect(t).toContain("**ACME COMERCIO LTDA** (CNPJ 11.222.333/0001-81), aos cuidados de **Maria.**");
    expect(t).toContain("mil e quinhentos reais");
    expect(t).toContain("até **5 funcionários**");
    expect(t).toContain("em 3 parcelas de **R$");
    expect(t).toContain("vale até **29/12/2026**");
    expect(t).toContain("## 4. Observações");
    expect(t).toContain("## 5. Próximos passos");
    expect(t.trim().endsWith("Bragança Paulista/SP, 14 de dezembro de 2026.")).toBe(true);
    expect(validadeAte(d, HOJE)).toBe("2026-12-29");
  });

  it("sem observações, os próximos passos viram a seção 4", () => {
    const t = textoProposta({ ...propostaInicial(HOJE), empresa: "Acme", honorario_mensal: 900, decimo_terceiro: false }, HOJE);
    expect(t).toContain("## 4. Próximos passos");
    expect(t).not.toContain("13º honorário");
  });
});
