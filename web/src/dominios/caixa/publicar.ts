// Publicar um documento na Caixa do cliente (139): sobe o arquivo e registra em hub_arquivos já visível ao cliente.
// O banco faz o resto (zz_caixa_publicar marca a publicação, zz_caixa_avisar põe o aviso na fila, 141 copia para o
// SharePoint). Usado na Caixa dos clientes e no Demonstrativos (balancete validado vai para Caixa › Contábil).
import { supabase } from "@/lib/supabase";
import { caminhoCaixa, competenciaBR } from "./caixa";
import type { AreaCaixa } from "./caixa";

const BUCKET = "hub-arquivos";

export async function publicarNaCaixa(o: {
  org: string;
  cliente: string;
  area: AreaCaixa;
  competencia: string | null; // AAAA-MM-01
  arquivo: Blob;
  nome: string;
}): Promise<void> {
  const sb = supabase();
  const caminho = caminhoCaixa(o.org, o.cliente, o.nome, Date.now());
  const tipo = o.arquivo.type || null;
  const up = await sb.storage.from(BUCKET).upload(caminho, o.arquivo, { contentType: tipo ?? undefined });
  if (up.error) throw up.error;
  const { error } = await sb.from("hub_arquivos").insert({
    org_id: o.org,
    app: "caixa",
    cliente_id: o.cliente,
    nome: o.nome,
    caminho,
    tamanho: o.arquivo.size,
    tipo,
    visivel_cliente: true,
    caixa_area: o.area,
    competencia: o.competencia,
  });
  if (error) {
    await sb.storage.from(BUCKET).remove([caminho]);
    throw error;
  }
}

/**
 * Nome do PDF dos demonstrativos na Caixa: "Demonstrativos contábeis 11-2026.pdf"; se o mês já foi para a caixa
 * (publicado de novo depois de uma correção), ganha "(revisão N)" para o cliente distinguir as versões.
 */
export function nomeDemonstrativoCaixa(competencia: string, existentes: string[]): string {
  const base = `Demonstrativos contábeis ${competenciaBR(competencia).replace("/", "-")}`;
  const ja = existentes.filter((n) => n.startsWith(base)).length;
  return ja ? `${base} (revisão ${ja}).pdf` : `${base}.pdf`;
}
