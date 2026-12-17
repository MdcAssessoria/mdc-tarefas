// PDF no navegador (pdf.js pelo pacote unpdf, sem configurar worker): conta páginas e palavras para o tempo mínimo
// de leitura e calcula a impressão digital (SHA-256) do arquivo.
import { contarPalavras } from "@/dominios/leitura/tempo";

export async function abrirPdf(bytes: Uint8Array) {
  const { getDocumentProxy } = await import("unpdf");
  return getDocumentProxy(bytes.slice()); // cópia: o pdf.js toma posse do buffer
}

export async function analisarPdf(bytes: Uint8Array): Promise<{ paginas: number; palavras: number }> {
  const pdf = await abrirPdf(bytes);
  let palavras = 0;
  for (let i = 1; i <= pdf.numPages; i++) {
    const c = await (await pdf.getPage(i)).getTextContent();
    palavras += contarPalavras(c.items.map((it) => ("str" in it ? it.str : "")).join(" "));
  }
  return { paginas: pdf.numPages, palavras };
}

export async function hashSha256(bytes: Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", bytes.slice().buffer);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
