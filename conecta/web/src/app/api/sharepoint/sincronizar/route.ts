// Copia para o SharePoint as versões ainda não copiadas (agendado de hora em hora no vercel.json; CRON_SECRET).
// O arquivo de trabalho fica no armazenamento interno; o SharePoint guarda a cópia oficial na árvore
// "NN Setor / TIPO Nome / CÓDIGO Título / CÓDIGO_vNN_data.pdf".
import { caminhoSharePoint } from "@/dominios/biblioteca/tipos";
import { respostaErro, servico } from "@/lib/servidor/servico";
import { enviarSharePoint, sharepointConfigurado } from "@/lib/servidor/sharepoint";
import { segredoConfere } from "@/lib/servidor/segredo";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(req: Request) {
  try {
    if (!segredoConfere(req.headers.get("authorization"), `Bearer ${process.env.CRON_SECRET ?? ""}`) || !process.env.CRON_SECRET)
      return Response.json({ erro: "Não autorizado." }, { status: 401 });
    if (!sharepointConfigurado()) return Response.json({ ok: true, copiadas: 0, aviso: "SharePoint não configurado." });
    const db = servico();
    const { data: pend, error } = await db.from("documento_versoes")
      .select("id, arquivo, documento:documentos(titulo, setor:setores(numero, nome), conta:contas(sharepoint_site, sharepoint_ligado))")
      .is("sharepoint_item", null).order("publicada_em").limit(20);
    if (error) throw new Error(error.message);
    let copiadas = 0;
    for (const v of (pend ?? []) as unknown as { id: string; arquivo: string; documento: { titulo: string; setor: { numero: number; nome: string }; conta: { sharepoint_site: string | null; sharepoint_ligado: boolean } } }[]) {
      const conta = v.documento.conta;
      if (!conta.sharepoint_ligado || !conta.sharepoint_site) continue;
      try {
        const { data, error: e } = await db.storage.from("documentos").download(v.arquivo);
        if (e || !data) throw new Error("arquivo não encontrado no armazenamento");
        const item = await enviarSharePoint(conta.sharepoint_site, caminhoSharePoint(v.arquivo, v.documento.setor, v.documento.titulo), new Uint8Array(await data.arrayBuffer()));
        await db.from("documento_versoes").update({ sharepoint_item: item, sharepoint_em: new Date().toISOString(), sharepoint_erro: null }).eq("id", v.id);
        copiadas++;
      } catch (e) {
        await db.from("documento_versoes").update({ sharepoint_erro: String(e instanceof Error ? e.message : e).slice(0, 300) }).eq("id", v.id);
      }
    }
    return Response.json({ ok: true, copiadas }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return respostaErro(e, 500);
  }
}
