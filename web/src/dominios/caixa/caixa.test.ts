// Testes das regras puras da Caixa do cliente.
import { describe, expect, it } from "vitest";
import { caminhoCaixa, competenciaBR, competenciaDoMes, ehNovo, mesAnterior, nomeArea, nomeSeguro, pastas } from "./caixa";

describe("caixa do cliente", () => {
  it("nomes e competência", () => {
    expect(nomeArea("dp")).toBe("Departamento Pessoal");
    expect(nomeArea(null)).toBe("Outros");
    expect(competenciaBR("2026-11-01")).toBe("11/2026");
    expect(competenciaBR(null)).toBe("");
    expect(competenciaDoMes("2026-11")).toBe("2026-11-01");
    expect(competenciaDoMes("")).toBeNull();
    expect(mesAnterior("2026-12-10")).toBe("2026-11");
    expect(mesAnterior("2027-01-05")).toBe("2026-12");
  });
  it("caminho na pasta do cliente, sem acento", () => {
    expect(nomeSeguro("Guia DAS março.pdf")).toBe("Guia_DAS_marco.pdf");
    expect(caminhoCaixa("o", "c", "a b.pdf", 5)).toBe("o/caixa/c/5-a_b.pdf");
  });
  it("monta as pastas por área e competência", () => {
    const d = (id: string, area: string | null, comp: string | null, em = "2026-12-01T00:00:00Z") => ({
      id,
      nome: id,
      caixa_area: area,
      competencia: comp,
      publicado_em: em,
      enviado_em: em,
    });
    const p = pastas([
      d("a", "dp", "2026-10-01"),
      d("b", "fiscal", "2026-11-01"),
      d("c", "dp", "2026-11-01"),
      d("e", null, null),
      d("f", "dp", null),
    ]);
    expect(p.map((x) => x.area)).toEqual(["fiscal", "dp", "outros"]);
    expect(p[1].competencias.map((c) => c.competencia)).toEqual(["2026-11-01", "2026-10-01", null]);
    expect(ehNovo("a", new Set(["b"]))).toBe(true);
    expect(ehNovo("b", new Set(["b"]))).toBe(false);
  });
});
