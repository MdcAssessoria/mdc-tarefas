import { describe, expect, it } from "vitest";
import { lerPasse } from "./passe";

const agora = 1_800_000_000;
const base = { iss: "hub-mdc", aud: "conecta", iat: agora, exp: agora + 120, jti: "a1", conta: "mdc", sub: "u1",
  email: "Ana@MDC.com", nome: "Ana", setor: "Fiscal", cargo: "Analista", papel: "gestor" };

describe("passe de entrada", () => {
  it("lê e normaliza", () => {
    const p = lerPasse(base, agora + 10);
    expect(p.email).toBe("ana@mdc.com");
    expect(p.papel).toBe("gestor");
    expect(p.contaNome).toBe("Empresa");
  });
  it("recusa vencido, de outra audiência, validade longa e papel estranho", () => {
    expect(() => lerPasse(base, agora + 200)).toThrow(/venceu/);
    expect(() => lerPasse({ ...base, aud: "hub" }, agora)).toThrow(/não é para a intranet/);
    expect(() => lerPasse({ ...base, exp: agora + 3600 }, agora)).toThrow(/validade/);
    expect(() => lerPasse({ ...base, papel: "dono" }, agora)).toThrow(/Papel/);
    expect(() => lerPasse({ ...base, email: "x" }, agora)).toThrow(/e-mail/);
  });
});
