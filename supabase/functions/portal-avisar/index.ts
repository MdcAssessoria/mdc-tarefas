// Função portal-avisar (Caixa do cliente, migração 139): avisa as pessoas do Portal quando a MDC publica documento.
// Chamada pelo agendador portal-avisar (a cada 5 min, só com aviso esperando) com o cabeçalho x-agente-token, que o
// banco confere (portal_aviso_token_confere). Lê a fila (portal_avisos_proximos: espera 3 min para juntar um lote),
// junta por pessoa e cliente e manda UMA mensagem por e-mail (Microsoft 365, caixa do HUB, segredos GRAPH_*) e UMA por
// WhatsApp (API oficial da Meta, modelo aprovado WHATSAPP_MODELO_PORTAL com 4 campos; segredos WHATSAPP_*). Sem
// anexo: só a lista e o link do Portal. Canal sem segredo fica em silêncio (o outro segue). Nenhum dado pessoal no log.
import { createClient } from "@supabase/supabase-js";
import { chaveSecreta } from "../_compartilhado/chaves.ts";
import { enviarPeloGraph, lerGraph } from "../_email/graph.ts";
import { agrupar, assuntoEmail, corpoEmail, emailValido, numeroWhatsapp, parametrosWhatsapp, type Grupo, type LinhaAviso } from "./mensagens.ts";

const servico = () => createClient(Deno.env.get("SUPABASE_URL")!, chaveSecreta(), { auth: { persistSession: false } });
type Banco = ReturnType<typeof servico>;

const json = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

interface ConfigZap {
  token: string;
  numeroId: string;
  modelo: string;
  idioma: string;
  versao: string;
}
function lerZap(): ConfigZap | null {
  const v = (n: string) => (Deno.env.get(n) ?? "").trim();
  if (!v("WHATSAPP_TOKEN") || !v("WHATSAPP_NUMERO_ID") || !v("WHATSAPP_MODELO_PORTAL")) return null;
  return {
    token: v("WHATSAPP_TOKEN"),
    numeroId: v("WHATSAPP_NUMERO_ID"),
    modelo: v("WHATSAPP_MODELO_PORTAL"),
    idioma: v("WHATSAPP_IDIOMA") || "pt_BR",
    versao: v("WHATSAPP_VERSAO") || "v23.0",
  };
}

/** Manda o modelo de texto do Portal (sem mídia). Lança Error com frase simples se a Meta recusar. */
async function enviarZap(cfg: ConfigZap, para: string, parametros: string[]): Promise<void> {
  const r = await fetch(`https://graph.facebook.com/${cfg.versao}/${encodeURIComponent(cfg.numeroId)}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: para,
      type: "template",
      template: {
        name: cfg.modelo,
        language: { code: cfg.idioma },
        components: [{ type: "body", parameters: parametros.map((text) => ({ type: "text", text })) }],
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (r.ok) {
    await r.body?.cancel();
    return;
  }
  const c = (await r.json().catch(() => null)) as { error?: { code?: number; message?: string } } | null;
  if (r.status === 401) throw new Error("a Meta recusou o token do WhatsApp (WHATSAPP_TOKEN)");
  if (c?.error?.code === 132001 || c?.error?.code === 132000)
    throw new Error("o modelo do WhatsApp do Portal (WHATSAPP_MODELO_PORTAL) não existe, não foi aprovado ou não tem 4 campos");
  throw new Error(`o WhatsApp respondeu ${r.status}`);
}

async function rodar(sb: Banco) {
  const { data, error } = await sb.rpc("portal_avisos_proximos", { p_limite: 300 });
  if (error) throw new Error("fila");
  const grupos = agrupar((data ?? []) as LinhaAviso[]);
  const graph = lerGraph((n) => Deno.env.get(n));
  const zap = lerZap();
  let emails = 0;
  let zaps = 0;
  let falhas = 0;
  for (const g of grupos) {
    let okEmail = false;
    let okZap = false;
    const erros: string[] = [];
    let temporario = false;
    if (g.avisar_email && graph && emailValido(g.email)) {
      try {
        await enviarPeloGraph(graph, { para: g.email!, assunto: assuntoEmail(g), html: corpoEmail(g) });
        okEmail = true;
        emails++;
      } catch (e) {
        erros.push(`e-mail: ${(e as Error).message}`);
        temporario = true;
      }
    }
    const numero = numeroWhatsapp(g.celular);
    if (g.avisar_whatsapp && zap && numero) {
      try {
        await enviarZap(zap, numero, parametrosWhatsapp(g as Grupo));
        okZap = true;
        zaps++;
      } catch (e) {
        erros.push(`WhatsApp: ${(e as Error).message}`);
        temporario = temporario || !okEmail;
      }
    }
    if (erros.length) falhas++;
    // definitivo = saiu por algum canal, ou não há canal possível; só volta à fila se tudo falhou por erro
    const definitivo = !(temporario && !okEmail && !okZap);
    await sb.rpc("portal_avisos_marcar", {
      p_ids: g.ids,
      p_email: okEmail,
      p_whatsapp: okZap,
      p_erro: erros.join("; ") || (okEmail || okZap ? null : "Sem canal: falta e-mail válido ou celular, ou o canal não está configurado"),
      p_definitivo: definitivo,
    });
  }
  return { grupos: grupos.length, emails, whatsapp: zaps, falhas, canais: { email: !!graph, whatsapp: !!zap } };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { erro: "Use POST." });
  const sb = servico();
  try {
    const token = req.headers.get("x-agente-token");
    if (!token) return json(401, { erro: "Chamada não autorizada." });
    const ok = await sb.rpc("portal_aviso_token_confere", { p_token: token });
    if (ok.data !== true) return json(401, { erro: "Chamada não autorizada." });
    return json(200, await rodar(sb));
  } catch (e) {
    console.error("portal-avisar: erro", e instanceof Error ? e.name : "desconhecido");
    return json(500, { erro: "Não foi possível agora. Tente de novo em instantes." });
  }
});
