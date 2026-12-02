// Testes do filtro das listas com busca.
import { describe, expect, it } from "vitest";
import { filtrarOpcoes } from "./filtroOpcoes";

const ops = [
  { valor: "1", rotulo: "123 · Padaria São João Ltda", extra: "12.345.678/0001-90" },
  { valor: "2", rotulo: "45 · Clara Company Indústria", extra: "98.765.432/0001-10" },
  { valor: "3", rotulo: "Mecânica Clara", extra: "" },
];

describe("filtrarOpcoes", () => {
  it("busca vazia devolve todas", () => expect(filtrarOpcoes(ops, "  ")).toHaveLength(3));
  it("ignora acento e maiúsculas", () => expect(filtrarOpcoes(ops, "sao joao").map((o) => o.valor)).toEqual(["1"]));
  it("várias palavras em qualquer ordem", () => expect(filtrarOpcoes(ops, "clara mecanica").map((o) => o.valor)).toEqual(["3"]));
  it("acha pelo CNPJ com ou sem pontuação", () => {
    expect(filtrarOpcoes(ops, "12345678").map((o) => o.valor)).toEqual(["1"]);
    expect(filtrarOpcoes(ops, "98.765").map((o) => o.valor)).toEqual(["2"]);
  });
  it("acha pelo código do Domínio", () => expect(filtrarOpcoes(ops, "clara 45").map((o) => o.valor)).toEqual(["2"]));
  it("sem resultado devolve vazio", () => expect(filtrarOpcoes(ops, "xyz")).toEqual([]));
});
