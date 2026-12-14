// Baixa uma proposta anexada à oportunidade já assinada pela MDC (Função Edge proposta-pdf, certificado A1).
import { chamarFuncaoBruta } from "@/lib/funcoesEdge";

/** Baixa a proposta já assinada pela Função Edge e entrega o arquivo ao navegador. */
export async function baixarPropostaAssinada(arquivoId: string): Promise<void> {
  const r = await chamarFuncaoBruta("proposta-pdf", { corpo: { arquivo_id: arquivoId } });
  const blob = await r.blob();
  const nome = /filename="([^"]+)"/.exec(r.headers.get("content-disposition") ?? "")?.[1] ?? "proposta-MDC-assinada.pdf";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
