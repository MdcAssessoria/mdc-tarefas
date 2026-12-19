// Assinatura PAdES do PDF das demonstrações, com até duas assinaturas (decisão do Edvaldo, 19/12/2026):
// 1º a da EMPRESA (Ledgra Cofre: e-CPF do sócio, senão e-CNPJ da empresa; o HUB reserva o campo e o Ledgra assina,
//    a chave não vem para cá), 2º a do CONTADOR (e-CPF com CRC, migração 146; sem ele, o e-CNPJ do escritório, 013).
// Cada assinatura entra como atualização incremental do arquivo: a segunda não invalida a primeira
// (conferido com o pdfsig: as duas "Signature is Valid"). Verificável no Adobe e no validar.iti.gov.br.
import { Buffer } from "node:buffer";
import { plainAddPlaceholder } from "@signpdf/placeholder-plain";
import { P12Signer } from "@signpdf/signer-p12";
import { SignPdf } from "@signpdf/signpdf";

export type DadosAssinante = { nome: string; motivo: string; local: string; contato: string };

/** Reserva o campo de uma assinatura no fim do arquivo (sem mexer no que já foi assinado). */
export function reservarCampo(pdf: Uint8Array, o: DadosAssinante): Uint8Array {
  const com = plainAddPlaceholder({
    pdfBuffer: Buffer.from(pdf),
    reason: o.motivo,
    contactInfo: o.contato,
    name: o.nome,
    location: o.local,
    signatureLength: 16384,
  });
  return new Uint8Array(com);
}

/** Assina o campo reservado com o certificado A1 (.pfx). */
export async function assinarCampo(pdf: Uint8Array, pfx: Uint8Array, senha: string): Promise<Uint8Array> {
  const signer = new P12Signer(Buffer.from(pfx), { passphrase: senha });
  return new Uint8Array(await new SignPdf().sign(Buffer.from(pdf), signer));
}

/** Reserva e assina de uma vez (assinatura do contador). */
export async function assinar(pdf: Uint8Array, pfx: Uint8Array, senha: string, o: DadosAssinante): Promise<Uint8Array> {
  return await assinarCampo(reservarCampo(pdf, o), pfx, senha);
}

async function gzipBase64(bytes: Uint8Array): Promise<string> {
  const fluxo = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream("gzip"));
  const comp = new Uint8Array(await new Response(fluxo).arrayBuffer());
  let s = "";
  for (let i = 0; i < comp.length; i += 0x8000) s += String.fromCharCode(...comp.subarray(i, i + 0x8000));
  return btoa(s);
}

async function gunzipBase64(b64: string): Promise<Uint8Array> {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const fluxo = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(fluxo).arrayBuffer());
}

/** Quem assina pela empresa, segundo o Ledgra. */
export type Signatario = { tipo: "ecpf" | "ecnpj"; titular: string };
/** Resultado do pedido ao Ledgra: PDF assinado (ou só quem assinaria, na consulta) ou o motivo de não ter. */
export type RespostaEmpresa = { ok: true; quem: Signatario; pdf: Uint8Array | null } | { ok: false; motivo: string };

/**
 * Pede ao Ledgra (rota /api/public/hub/assinar-pdf) a assinatura pela empresa: e-CPF do sócio, senão e-CNPJ.
 * @param pdf PDF já com o campo reservado (reservarCampo); null = só CONSULTAR quem assinaria (para desenhar o quadro)
 * @param token código de integração do HUB com o Ledgra (integracao_token_ler('ledgra'))
 */
export async function assinarNoLedgra(pdf: Uint8Array | null, cnpj: string, email: string, token: string): Promise<RespostaEmpresa> {
  const base = (Deno.env.get("LEDGRA_URL") ?? "https://ledgra.com.br").replace(/\/+$/, "");
  let r: Response;
  try {
    r = await fetch(`${base}/api/public/hub/assinar-pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-hub-sistema": "hub", "x-hub-integracao": token },
      body: JSON.stringify(
        pdf
          ? { cnpj, solicitante_email: email, pdf_base64: await gzipBase64(pdf), compactado: "gzip" }
          : { acao: "consultar", cnpj, solicitante_email: email },
      ),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    return { ok: false, motivo: "o Ledgra não respondeu agora" };
  }
  // deno-lint-ignore no-explicit-any
  const corpo = (await r.json().catch(() => null)) as any;
  if (!r.ok || !corpo?.tipo) {
    if (r.status === 404) return { ok: false, motivo: "o Ledgra ainda não tem a assinatura das demonstrações ligada" };
    return { ok: false, motivo: String(corpo?.erro ?? "o Ledgra recusou a assinatura") };
  }
  const quem: Signatario = { tipo: corpo.tipo === "ecpf" ? "ecpf" : "ecnpj", titular: String(corpo.titular ?? "") };
  if (!pdf) return { ok: true, quem, pdf: null };
  if (!corpo.pdf_base64) return { ok: false, motivo: "o Ledgra não devolveu o PDF assinado" };
  try {
    return { ok: true, quem, pdf: await gunzipBase64(String(corpo.pdf_base64)) };
  } catch {
    return { ok: false, motivo: "o PDF assinado pelo Ledgra veio com defeito" };
  }
}
