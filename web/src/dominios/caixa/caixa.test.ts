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

describe("demonstrativos na caixa", () => {
  it("nomeia o PDF do mês e numera as revisões", async () => {
    const { nomeDemonstrativoCaixa } = await import("./publicar");
    expect(nomeDemonstrativoCaixa("2026-11-01", [])).toBe("Demonstrativos contábeis 11-2026.pdf");
    expect(nomeDemonstrativoCaixa("2026-11-01", ["Demonstrativos contábeis 11-2026.pdf", "DAS.pdf"])).toBe("Demonstrativos contábeis 11-2026 (revisão 1).pdf");
  });
});

describe("lote pelo CNPJ", () => {
  it("lê o CNPJ do nome do arquivo com ou sem pontuação", async () => {
    const { cnpjNoNome } = await import("./caixa");
    expect(cnpjNoNome("DAS 11-2026 26.255.288/0001-39.pdf")).toBe("26255288000139");
    expect(cnpjNoNome("26255288000139_FGTS.pdf")).toBe("26255288000139");
    expect(cnpjNoNome("folha novembro.pdf")).toBeNull();
  });

  it("casa pelo CNPJ, depois pela raiz de um cliente só", async () => {
    const { clienteDoArquivo } = await import("./caixa");
    const clientes = [
      { id: "a", cnpj: "26.255.288/0001-39" },
      { id: "b", cnpj: "07.591.430/0001-74" },
      { id: "c", cnpj: "07.591.430/0003-36" },
    ];
    expect(clienteDoArquivo("26255288000139 DAS.pdf", clientes)).toEqual({ cliente: clientes[0], como: "cnpj" });
    expect(clienteDoArquivo("26255288000200 DAS.pdf", clientes)).toEqual({ cliente: clientes[0], como: "raiz" });
    expect(clienteDoArquivo("07591430000255 DAS.pdf", clientes).como).toBe("nenhum");
    expect(clienteDoArquivo("DAS.pdf", clientes).como).toBe("nenhum");
  });
});
