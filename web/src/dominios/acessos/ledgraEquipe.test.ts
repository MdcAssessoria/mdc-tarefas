// Testes da frase do aviso da sincronização HUB → Ledgra (133).
import { describe, expect, it } from "vitest";
import { resumoLedgra } from "./ledgraEquipe";

describe("resumoLedgra", () => {
  it("sem ninguém não diz nada", () => expect(resumoLedgra([])).toBe(""));
  it("uma pessoa atualizada", () =>
    expect(resumoLedgra([{ email: "a@mdc.com", situacao: "atualizado" }])).toBe("O Ledgra recebeu os módulos."));
  it("conta as atualizadas e explica quem ficou de fora", () =>
    expect(
      resumoLedgra([
        { email: "a@mdc.com", situacao: "sem_mudanca" },
        { email: "b@mdc.com", situacao: "sem_equipe", motivo: "O e-mail b@mdc.com não está ativo na Equipe MDC do Ledgra." },
        { email: "c@mdc.com", situacao: "erro" },
      ]),
    ).toBe(
      "O Ledgra recebeu os módulos de 1 de 3 pessoas. O e-mail b@mdc.com não está ativo na Equipe MDC do Ledgra. c@mdc.com: não foi atualizado no Ledgra.",
    ));
  it("equipe inteira", () =>
    expect(
      resumoLedgra([
        { email: "a@mdc.com", situacao: "atualizado" },
        { email: "b@mdc.com", situacao: "administrador" },
      ]),
    ).toBe("O Ledgra recebeu os módulos de 2 pessoas."));
  it("quem entrou na Equipe MDC ganha o aviso do que falta", () =>
    expect(
      resumoLedgra([{ email: "dp@mdc.com", situacao: "incluido", motivo: "falta a carteira de empresas." }]),
    ).toBe("O Ledgra recebeu os módulos. dp@mdc.com: falta a carteira de empresas."));
});
