import { describe, expect, it } from "vitest";
import { linhaDfcAuto, ondeFicou } from "./calculosDemonstracoes";
import type { Linha } from "./balancete/tipos";

const l = (descricao: string, grupo: Linha["grupo"]): Linha => ({
  codigo: null,
  classificacao: "1.1.3.07.000001",
  descricao,
  nivel: 5,
  analitica: true,
  saldo_anterior: 0,
  debitos: 0,
  creditos: 0,
  saldo_atual: 0,
  grupo,
});

// Greencore 11/2026: dinheiro emprestado a holdings do grupo aparecia como consumo da operação (18/12/2026)
describe("DFC — créditos com empresas de participações", () => {
  it("holding com nome de empresa vai para investimento (empréstimos concedidos)", () => {
    expect(linhaDfcAuto(l("ANDROMEDA PARTICIPAÇÕES E SERVIÇOS LTDA", "ac_outros"))).toBe("emprestimos_concedidos");
    expect(linhaDfcAuto(l("PEGASUS PART E SERV LTDA", "ac_outros"))).toBe("emprestimos_concedidos");
  });
  it("adiantamento comum e cota de cooperativa não mudam", () => {
    expect(linhaDfcAuto(l("ADIANTAMENTO DE IMPORTAÇÃO", "ac_outros"))).toBe("outros_ativos");
    expect(linhaDfcAuto(l("PARTICIPAÇÃO DE CAPITAL DE COOPERATIVA", "anc_permanente"))).toBe("imobilizado");
  });
  it("conta a pagar a holding é mútuo com sócios (financiamento)", () => {
    expect(linhaDfcAuto(l("PEGASUS PART E SERVIÇOS LTDA", "pc_outros"))).toBe("socios");
  });
});

describe("ondeFicou", () => {
  it("cita os dois maiores consumos do capital de giro", () => {
    const op = [
      { chave: "lucro", rotulo: "", valor: 3_700_000 },
      { chave: "clientes", rotulo: "", valor: -10_600_000 },
      { chave: "estoques", rotulo: "", valor: -7_600_000 },
      { chave: "outros_ativos", rotulo: "", valor: -10_900_000 },
      { chave: "fornecedores", rotulo: "", valor: 21_000_000 },
    ];
    expect(ondeFicou({ operacional: op })).toBe("em adiantamentos e créditos e a receber de clientes");
    expect(ondeFicou({ operacional: [{ chave: "lucro", rotulo: "", valor: -5 }] })).toBe("");
  });
});
