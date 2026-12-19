// Testes das regras puras da assinatura da empresa e do contador nas demonstrações.
import { describe, expect, it } from "vitest";
import { lerAviso } from "./assinatura";

describe("lerAviso", () => {
  it("decodifica o aviso com acento e ignora vazio ou quebrado", () => {
    expect(lerAviso(encodeURIComponent("Falta a assinatura da empresa: certificado vencido."))).toBe(
      "Falta a assinatura da empresa: certificado vencido.",
    );
    expect(lerAviso("")).toBeNull();
    expect(lerAviso(null)).toBeNull();
    expect(lerAviso("%E0%A4%A")).toBeNull();
  });
});
