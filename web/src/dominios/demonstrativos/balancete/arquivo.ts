// Abre o arquivo do balancete escolhido na tela: PDF (como o Domínio envia) ou Excel/CSV, e devolve a leitura das contas.
import { lerPlanilha } from "@/lib/arquivos/planilha";
import { lerBalancete, type Leitura } from "./leitura";
import { matrizDoBalancetePdf, trechosDoPdf } from "./pdf";

/** Tipos aceitos na escolha de arquivos (o mesmo filtro vale para o arrastar e soltar). */
export const TIPOS_BALANCETE = ".pdf,.xls,.xlsx,.csv,.txt";
export const ehArquivoBalancete = (nome: string) => /\.(pdf|xlsx?|csv|txt)$/i.test(nome);

export async function lerArquivoBalancete(arq: File): Promise<Leitura> {
  if (/\.pdf$/i.test(arq.name) || arq.type === "application/pdf") {
    const { matriz, avisos } = matrizDoBalancetePdf(await trechosDoPdf(new Uint8Array(await arq.arrayBuffer())));
    const l = lerBalancete(matriz);
    l.avisos.unshift(...avisos);
    return l;
  }
  const { abas, dados } = await lerPlanilha(arq, true);
  return lerBalancete(dados[abas[0]]);
}
