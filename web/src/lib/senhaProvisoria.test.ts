import { describe, expect, it } from "vitest";
import { precisaTrocarSenha, problemaSenhaNova, problemaSenhaProvisoria } from "./senhaProvisoria";

describe("senha provisória", () => {
  it("só pede a troca com a marca trocar_senha verdadeira", () => {
    expect(precisaTrocarSenha({ user: { app_metadata: { trocar_senha: true } } })).toBe(true);
    expect(precisaTrocarSenha({ user: { app_metadata: { trocar_senha: "true" } } })).toBe(false);
    expect(precisaTrocarSenha({ user: { app_metadata: { provider: "email" } } })).toBe(false);
    expect(precisaTrocarSenha(null)).toBe(false);
    expect(precisaTrocarSenha(undefined)).toBe(false);
  });
});

describe("senha provisória digitada pelo administrador", () => {
  it("aceita vazio (o HUB gera) e senhas de 8 a 72 caracteres", () => {
    expect(problemaSenhaProvisoria("")).toBeNull();
    expect(problemaSenhaProvisoria("Mdc@2026")).toBeNull();
    expect(problemaSenhaProvisoria("curta")).toMatch(/pelo menos 8/);
    expect(problemaSenhaProvisoria("x".repeat(73))).toMatch(/no máximo 72/);
    expect(problemaSenhaProvisoria(" Mdc@2026")).toMatch(/espaço/);
  });
});

describe("problemaSenhaNova", () => {
  it("pede a atual, confere tamanho, repetição e diferença", () => {
    expect(problemaSenhaNova("", "abcdefgh", "abcdefgh")).toMatch(/atual/);
    expect(problemaSenhaNova("velha123", "curta", "curta")).toMatch(/8/);
    expect(problemaSenhaNova("velha123", "abcdefgh", "abcdefgx")).toMatch(/iguais/);
    expect(problemaSenhaNova("abcdefgh", "abcdefgh", "abcdefgh")).toMatch(/diferente/);
    expect(problemaSenhaNova("velha123", "abcdefgh", "abcdefgh")).toBeNull();
  });
});
