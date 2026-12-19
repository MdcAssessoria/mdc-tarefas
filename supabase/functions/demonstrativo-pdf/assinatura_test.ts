// Testes da assinatura dupla (empresa + contador) do PDF das demonstrações (Deno).
// Rode: cd supabase/functions/demonstrativo-pdf && deno test -A --config deno.json assinatura_test.ts
// A conferência criptográfica completa foi feita com o pdfsig (as duas "Signature is Valid"); aqui confere a estrutura:
// duas assinaturas, a segunda acrescentada no fim sem mexer nos bytes que a primeira cobre.
import forge from "node-forge";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { assinar, assinarCampo, reservarCampo } from "./assinatura.ts";

/** Certificado de teste (autoassinado, só para o teste) em .pfx com a senha "teste". */
function pfxDeTeste(nome: string): Uint8Array {
  const chaves = forge.pki.rsa.generateKeyPair(1024);
  const cert = forge.pki.createCertificate();
  cert.publicKey = chaves.publicKey;
  cert.serialNumber = "01";
  cert.validity.notBefore = new Date(Date.now() - 86_400_000);
  cert.validity.notAfter = new Date(Date.now() + 86_400_000);
  const attrs = [{ name: "commonName", value: nome }];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.sign(chaves.privateKey, forge.md.sha256.create());
  const p12 = forge.pkcs12.toPkcs12Asn1(chaves.privateKey, [cert], "teste", { algorithm: "3des" });
  const der = forge.asn1.toDer(p12).getBytes();
  return Uint8Array.from(der, (c: string) => c.charCodeAt(0));
}

const texto = (b: Uint8Array) => new TextDecoder("latin1").decode(b);

Deno.test("empresa e contador: duas assinaturas, a segunda sem mexer na primeira", async () => {
  const doc = await PDFDocument.create();
  const f = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage().drawText("Balanço patrimonial", { x: 50, y: 700, font: f });
  const base = await doc.save({ useObjectStreams: false });

  const daEmpresa = await assinarCampo(
    reservarCampo(base, { nome: "EMPRESA TESTE", motivo: "Administração", local: "Brasil", contato: "x" }),
    pfxDeTeste("EMPRESA TESTE:12345678000199"),
    "teste",
  );
  const final = await assinar(daEmpresa, pfxDeTeste("CONTADOR TESTE:12345678901"), "teste", {
    nome: "CONTADOR TESTE", motivo: "Responsável técnico", local: "Bragança Paulista/SP", contato: "MDC",
  });

  const t = texto(final);
  const faixas = [...t.matchAll(/\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g)];
  if (faixas.length !== 2) throw new Error(`esperava 2 assinaturas, achei ${faixas.length}`);
  // a 1ª assinatura cobre o arquivo como estava; a 2ª vem depois e cobre o arquivo inteiro
  const fim1 = Number(faixas[0][3]) + Number(faixas[0][4]);
  if (fim1 !== daEmpresa.length) throw new Error("a assinatura da empresa não cobre o arquivo que ela assinou");
  if (texto(final.subarray(0, fim1)) !== texto(daEmpresa)) throw new Error("a assinatura do contador mexeu na da empresa");
  const fim2 = Number(faixas[1][3]) + Number(faixas[1][4]);
  if (fim2 !== final.length) throw new Error("a assinatura do contador não cobre o arquivo inteiro");
});
