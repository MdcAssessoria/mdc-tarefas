// Testes de dominios/acessos/modulos.ts (limpeza de módulos desligados antes de editar e gravar).
import { describe, expect, it } from "vitest";
import { semModulosDesligados } from "./modulos";

const catalogo = [
  { slug: "tarefas", status: "ativo" },
  { slug: "comercial", status: "beta" },
  { slug: "creditos", status: "em_breve" },
  { slug: "licencas", status: "desligado" },
];

describe("semModulosDesligados", () => {
  it("tira o módulo desligado e mantém ativo, beta e em breve (como o banco)", () => {
    expect(
      semModulosDesligados({ tarefas: "operar", comercial: "ver", creditos: "ver", licencas: "gerir" }, catalogo),
    ).toEqual({ tarefas: "operar", comercial: "ver", creditos: "ver" });
  });
  it("tira módulo que nem existe mais no catálogo", () => {
    expect(semModulosDesligados({ tarefas: "ver", antigo: "gerir" }, catalogo)).toEqual({ tarefas: "ver" });
  });
  it("lista vazia ou nula vira objeto vazio", () => {
    expect(semModulosDesligados(null, catalogo)).toEqual({});
    expect(semModulosDesligados({}, catalogo)).toEqual({});
  });
  it("funciona mesmo se o catálogo recebido já vier sem os desligados", () => {
    const soLigados = catalogo.filter((f) => f.status !== "desligado");
    expect(semModulosDesligados({ licencas: "ver", tarefas: "gerir" }, soLigados)).toEqual({ tarefas: "gerir" });
  });
});
