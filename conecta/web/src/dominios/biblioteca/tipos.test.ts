import { describe, expect, it } from "vitest";
import { caminhoSharePoint, nomeSeguro } from "./tipos";

describe("pasta da biblioteca", () => {
  it("nome sem acento nem caractere especial", () => {
    expect(nomeSeguro("Apuração do ICMS/MG: #1")).toBe("Apuracao do ICMSMG 1");
  });
  it("monta o caminho do SharePoint pela árvore setor/tipo/documento", () => {
    expect(caminhoSharePoint("c1/documentos/04/POP/FIS-POP-003/FIS-POP-003_v01_2026-12-17.pdf", { numero: 4, nome: "Fiscal" }, "Apuração do ICMS MG"))
      .toBe("04 Fiscal/POP Procedimentos/FIS-POP-003 Apuracao do ICMS MG/FIS-POP-003_v01_2026-12-17.pdf");
  });
});
