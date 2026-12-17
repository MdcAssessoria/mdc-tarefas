import { describe, expect, it } from "vitest";
import { RelogioLeitura, contarPalavras, tempoLeitura, textoTempo } from "./tempo";

describe("tempo de leitura", () => {
  it("segue a regra do banco: palavras/ppm, mínimo 30 s e 20 s por página", () => {
    expect(tempoLeitura(400, 2, 200)).toBe(120);
    expect(tempoLeitura(10, 1, 200)).toBe(30);
    expect(tempoLeitura(100, 10, 200)).toBe(200);
  });
  it("texto do tempo e contagem de palavras", () => {
    expect(textoTempo(125)).toBe("2 min 05 s");
    expect(textoTempo(9.2)).toBe("10 s");
    expect(contarPalavras("O prazo — do dia 10  passa para 8.")).toBe(8);
  });
  it("relógio só conta com a aba visível e a pessoa ativa", () => {
    const r = new RelogioLeitura(0, 90);
    for (let t = 1; t <= 10; t++) r.tique(t * 1000, true);
    expect(r.ativos).toBe(10);
    for (let t = 11; t <= 20; t++) r.tique(t * 1000, false); // aba escondida
    expect(r.ativos).toBe(10);
    for (let t = 21; t <= 200; t++) r.tique(t * 1000, true); // parada desde o segundo 0: conta só até 90 s
    expect(r.ativos).toBe(80);
    expect(r.parado).toBe(true);
    r.interacao(200_000);
    r.tique(201_000, true);
    expect(r.ativos).toBe(81);
  });
});
