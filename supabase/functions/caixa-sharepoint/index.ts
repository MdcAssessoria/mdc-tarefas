// Função caixa-sharepoint (141): copia para o SharePoint todo documento publicado na caixa do cliente (139).
// Destino (decisão do Edvaldo, 11/12/2026): Arquivo do Ledgra › Clientes › <RAZÃO - CNPJ> › Portal › <Área> › <AAAA-MM>.
// Duas formas de chamar:
//  - agendador (cron caixa-sharepoint, a cada 10 min só com cópia esperando): cabeçalho x-agente-token, conferido no
//    banco (caixa_sharepoint_token_confere); lê a fila (caixa_sharepoint_pendentes) e marca cada arquivo
//    (caixa_sharepoint_marcar). Falha conta tentativa; depois de 5 para e a tela mostra o motivo.
//  - tela (administrador, com o login dele): {"acao":"testar"} confere se o HUB alcança o site e a pasta dos clientes.
// Acesso ao Microsoft 365: aplicativo do HUB por credenciais de aplicativo (segredos MS_* do agente de balancetes ou,
// se faltarem, os GRAPH_* do e-mail). O aplicativo precisa de permissão de escrita no site do Arquivo do Ledgra.
// Nenhum dado pessoal ou conteúdo de arquivo vai para o log.
import { createClient } from "@supabase/supabase-js";
import { chavePublica, chaveSecreta } from "../_compartilhado/chaves.ts";
import { acharPastaDoCliente, caminhoDentroDoCliente, nomeDoArquivo, nomeSharepoint, pastaNovaDoCliente } from "./caminhos.ts";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const servico = () => createClient(URL_SB, chaveSecreta(), { auth: { persistSession: false } });
type Banco = ReturnType<typeof servico>;

const ORIGENS = ["https://hub.mdcassessoria.com", "https://mdc-tarefas.vercel.app", "https://portal.mdcassessoria.com"];
function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGENS.includes(o) ? o : ORIGENS[0],
    "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}
const json = (req: Request, status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json", ...cors(req) } });

class ErroCaixa extends Error {
  override name = "ErroCaixa";
}

// ----------------------------------------------------------------------------------------------- Microsoft Graph
async function tokenGraph(): Promise<string> {
  const v = (n: string) => (Deno.env.get(n) ?? "").trim();
  const tenant = v("MS_TENANT_ID") || v("GRAPH_TENANT_ID");
  const id = v("MS_CLIENT_ID") || v("GRAPH_CLIENT_ID");
  const segredo = v("MS_CLIENT_SECRET") || v("GRAPH_CLIENT_SECRET");
  if (!tenant || !id || !segredo) throw new ErroCaixa("O acesso do HUB ao Microsoft 365 não está configurado.");
  const r = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`, {
    method: "POST",
    body: new URLSearchParams({ client_id: id, client_secret: segredo, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
    signal: AbortSignal.timeout(15_000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new ErroCaixa("A Microsoft recusou o acesso do HUB (aplicativo ou segredo).");
  return j.access_token as string;
}

async function graph(token: string, caminho: string, init: RequestInit = {}): Promise<Response | null> {
  for (let tentativa = 1; ; tentativa++) {
    let r: Response;
    try {
      r = await fetch(caminho.startsWith("https://") ? caminho : `https://graph.microsoft.com/v1.0${caminho}`, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, ...(typeof init.body === "string" ? { "Content-Type": "application/json" } : {}), ...(init.headers ?? {}) },
        signal: AbortSignal.timeout(60_000),
      });
    } catch {
      if (tentativa < 2) continue;
      throw new ErroCaixa("Sem resposta do SharePoint agora; tenta de novo na próxima rodada.");
    }
    if (r.status === 404) return null;
    if (r.status === 401 || r.status === 403)
      throw new ErroCaixa("O aplicativo do HUB não tem permissão de escrita nesse site do SharePoint (o TI precisa liberar).");
    if (r.status === 429 || r.status >= 500) {
      if (tentativa < 3) {
        await new Promise((ok) => setTimeout(ok, Math.min(Number(r.headers.get("Retry-After")) || 2, 5) * 1000));
        continue;
      }
      throw new ErroCaixa(`O SharePoint está ocupado (${r.status}); tenta de novo na próxima rodada.`);
    }
    if (!r.ok && r.status !== 409) throw new ErroCaixa(`O SharePoint respondeu com erro (${r.status}).`);
    return r;
  }
}

const codificar = (p: string) => p.split("/").filter(Boolean).map(encodeURIComponent).join("/");
const BIBLIOTECAS_PADRAO = ["documentos", "documents", "shared documents", "documentos compartilhados"];

interface Destino {
  driveId: string;
  baseId: string;
}
async function abrirDestino(token: string, site: string, biblioteca: string, pasta: string): Promise<Destino> {
  const url = new URL(site);
  const caminhoSite = url.pathname.replace(/\/+$/, "");
  const s = await graph(token, caminhoSite ? `/sites/${url.hostname}:${caminhoSite}` : `/sites/${url.hostname}`);
  if (!s) throw new ErroCaixa("Não encontrei o site do SharePoint configurado.");
  const siteId = (await s.json()).id as string;
  const d = await graph(token, `/sites/${siteId}/drives`);
  const lista = ((await d!.json()).value ?? []) as { id: string; name: string }[];
  const alvo = biblioteca.trim().toLowerCase();
  const drive =
    lista.find((x) => x.name.toLowerCase() === alvo) ??
    (BIBLIOTECAS_PADRAO.includes(alvo) ? lista.find((x) => BIBLIOTECAS_PADRAO.includes(x.name.toLowerCase())) : undefined);
  if (!drive) throw new ErroCaixa(`Não encontrei a biblioteca "${biblioteca}" no site.`);
  const b = await graph(token, `/drives/${drive.id}/root:/${codificar(pasta)}`);
  if (!b) throw new ErroCaixa(`Não encontrei a pasta "${pasta}" na biblioteca.`);
  return { driveId: drive.id, baseId: (await b.json()).id as string };
}

async function filhos(token: string, driveId: string, itemId: string) {
  const todos: { id: string; name: string; folder?: unknown }[] = [];
  let prox: string | null = `/drives/${driveId}/items/${itemId}/children?$select=id,name,folder&$top=999`;
  while (prox) {
    const r = await graph(token, prox);
    if (!r) break;
    const j = await r.json();
    todos.push(...(j.value ?? []));
    prox = j["@odata.nextLink"] ?? null;
  }
  return todos.filter((x) => x.folder);
}

/** Pasta filha com esse nome; cria se faltar (e relê se outra rodada criou ao mesmo tempo). */
async function subpasta(token: string, driveId: string, paiId: string, nome: string): Promise<string> {
  const achou = await graph(token, `/drives/${driveId}/items/${paiId}:/${encodeURIComponent(nome)}`);
  if (achou) return (await achou.json()).id as string;
  const nova = await graph(token, `/drives/${driveId}/items/${paiId}/children`, {
    method: "POST",
    body: JSON.stringify({ name: nome, folder: {}, "@microsoft.graph.conflictBehavior": "fail" }),
  });
  if (nova && nova.status !== 409) return (await nova.json()).id as string;
  const relida = await graph(token, `/drives/${driveId}/items/${paiId}:/${encodeURIComponent(nome)}`);
  if (!relida) throw new ErroCaixa(`Não consegui criar a pasta "${nome}".`);
  return (await relida.json()).id as string;
}

/** Envia o arquivo (até 4 MB direto; maior por sessão de envio em pedaços). Nome repetido ganha número. Devolve o link. */
async function enviar(token: string, driveId: string, pastaId: string, nome: string, bytes: Uint8Array): Promise<string> {
  const alvo = `/drives/${driveId}/items/${pastaId}:/${encodeURIComponent(nome)}:`;
  if (bytes.length <= 4 * 1024 * 1024) {
    const r = await graph(token, `${alvo}/content?@microsoft.graph.conflictBehavior=rename`, {
      method: "PUT",
      body: new Blob([bytes as BlobPart]),
      headers: { "Content-Type": "application/octet-stream" },
    });
    return (await r!.json()).webUrl as string;
  }
  const s = await graph(token, `${alvo}/createUploadSession`, {
    method: "POST",
    body: JSON.stringify({ item: { "@microsoft.graph.conflictBehavior": "rename" } }),
  });
  const urlEnvio = (await s!.json()).uploadUrl as string;
  const PEDACO = 16 * 327_680; // 5 MiB, múltiplo de 320 KiB (regra do Graph)
  let fim = 0;
  let ultimo: Response | null = null;
  for (let ini = 0; ini < bytes.length; ini = fim) {
    fim = Math.min(ini + PEDACO, bytes.length);
    const r = await fetch(urlEnvio, {
      method: "PUT",
      body: new Blob([bytes.slice(ini, fim) as BlobPart]),
      headers: { "Content-Range": `bytes ${ini}-${fim - 1}/${bytes.length}` },
      signal: AbortSignal.timeout(120_000),
    });
    if (!r.ok) throw new ErroCaixa(`O SharePoint recusou parte do arquivo (${r.status}).`);
    ultimo = r;
  }
  return ((await ultimo!.json()) as { webUrl: string }).webUrl;
}

// ----------------------------------------------------------------------------------------------- rodada
interface Pendente {
  id: string;
  org_id: string;
  site: string;
  biblioteca: string;
  pasta: string;
  subpasta: string;
  cliente_id: string;
  cnpj: string;
  razao_social: string;
  nome: string;
  caminho: string;
  area: string | null;
  competencia: string | null;
}

async function rodar(sb: Banco) {
  const { data, error } = await sb.rpc("caixa_sharepoint_pendentes", { p_limite: 50 });
  if (error) throw new Error("fila");
  const lista = (data ?? []) as Pendente[];
  if (!lista.length) return { copiados: 0, falhas: 0 };
  const porOrg = new Map<string, Pendente[]>();
  for (const p of lista) porOrg.set(p.org_id, [...(porOrg.get(p.org_id) ?? []), p]);
  let token: string;
  try {
    token = await tokenGraph();
  } catch (e) {
    // sem acesso ao Microsoft 365 nada é copiado; registra o motivo para a tela e não gasta as tentativas dos arquivos
    const msg = e instanceof ErroCaixa ? e.message : "Falha ao obter o acesso ao Microsoft 365.";
    for (const org of porOrg.keys()) await sb.rpc("caixa_sharepoint_execucao", { p_org: org, p_resultado: msg });
    return { copiados: 0, falhas: 0, aviso: msg };
  }
  let copiados = 0;
  let falhas = 0;
  for (const [org, docs] of porOrg) {
    const c0 = docs[0];
    let destino: Destino;
    try {
      destino = await abrirDestino(token, c0.site, c0.biblioteca, c0.pasta);
    } catch (e) {
      const msg = e instanceof ErroCaixa ? e.message : "Falha ao abrir a pasta do SharePoint.";
      for (const d of docs) await sb.rpc("caixa_sharepoint_marcar", { p_arquivo: d.id, p_url: null, p_erro: msg });
      await sb.rpc("caixa_sharepoint_execucao", { p_org: org, p_resultado: msg });
      falhas += docs.length;
      continue;
    }
    const pastasClientes = await filhos(token, destino.driveId, destino.baseId);
    const cacheCliente = new Map<string, string>();
    for (const d of docs) {
      try {
        let pastaCliente = cacheCliente.get(d.cliente_id);
        if (!pastaCliente) {
          const achou = acharPastaDoCliente(pastasClientes, d.cnpj, d.razao_social);
          pastaCliente = achou?.id ??
            (await subpasta(token, destino.driveId, destino.baseId, d.cnpj ? pastaNovaDoCliente(d.razao_social, d.cnpj) : nomeSharepoint(d.razao_social)));
          cacheCliente.set(d.cliente_id, pastaCliente);
        }
        let pai = pastaCliente;
        for (const nome of caminhoDentroDoCliente(d.subpasta, d.area, d.competencia)) pai = await subpasta(token, destino.driveId, pai, nome);
        const baixado = await sb.storage.from("hub-arquivos").download(d.caminho);
        if (baixado.error || !baixado.data) throw new ErroCaixa("O arquivo não foi encontrado no armazenamento do HUB.");
        const url = await enviar(token, destino.driveId, pai, nomeDoArquivo(d.nome), new Uint8Array(await baixado.data.arrayBuffer()));
        await sb.rpc("caixa_sharepoint_marcar", { p_arquivo: d.id, p_url: url, p_erro: null });
        copiados++;
      } catch (e) {
        falhas++;
        await sb.rpc("caixa_sharepoint_marcar", {
          p_arquivo: d.id,
          p_url: null,
          p_erro: e instanceof ErroCaixa ? e.message : "Falha inesperada ao copiar.",
        });
      }
    }
    await sb.rpc("caixa_sharepoint_execucao", {
      p_org: org,
      p_resultado: `${copiados} copiado(s)${falhas ? `, ${falhas} com falha` : ""}`,
    });
  }
  return { copiados, falhas };
}

/** Teste da tela: só o administrador (a linha de configuração só é visível para ele). */
async function testar(req: Request, sb: Banco) {
  const auth = req.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json(req, 401, { erro: "Entre no HUB para testar." });
  const doUsuario = createClient(URL_SB, chavePublica(), { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: cfg } = await doUsuario.from("caixa_sharepoint").select("org_id,site,biblioteca,pasta").maybeSingle();
  if (!cfg) return json(req, 403, { erro: "Só o administrador testa a pasta do SharePoint." });
  try {
    const token = await tokenGraph();
    const d = await abrirDestino(token, cfg.site, cfg.biblioteca, cfg.pasta);
    const n = (await filhos(token, d.driveId, d.baseId)).length;
    const msg = `Conexão ok: o HUB enxerga a pasta dos clientes (${n} pasta(s) de cliente).`;
    await sb.rpc("caixa_sharepoint_execucao", { p_org: cfg.org_id, p_resultado: msg });
    return json(req, 200, { ok: true, mensagem: msg });
  } catch (e) {
    const msg = e instanceof ErroCaixa ? e.message : "Falha ao falar com o SharePoint.";
    await sb.rpc("caixa_sharepoint_execucao", { p_org: cfg.org_id, p_resultado: msg });
    return json(req, 200, { ok: false, mensagem: msg });
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { erro: "Use POST." });
  const sb = servico();
  try {
    const corpo = (await req.json().catch(() => ({}))) as { acao?: string };
    if (corpo.acao === "testar") return await testar(req, sb);
    const token = req.headers.get("x-agente-token");
    if (!token) return json(req, 401, { erro: "Chamada não autorizada." });
    const ok = await sb.rpc("caixa_sharepoint_token_confere", { p_token: token });
    if (ok.data !== true) return json(req, 401, { erro: "Chamada não autorizada." });
    return json(req, 200, await rodar(sb));
  } catch (e) {
    console.error("caixa-sharepoint: erro", e instanceof Error ? e.name : "desconhecido");
    return json(req, 500, { erro: "Não foi possível agora. Tente de novo em instantes." });
  }
});
