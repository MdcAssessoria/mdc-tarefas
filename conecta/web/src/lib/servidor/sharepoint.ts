// Cópia para a pasta "Intranet" no SharePoint da empresa, pelo Microsoft Graph com permissão de aplicativo
// (Sites.Selected: o aplicativo só enxerga esse site e nenhum usuário tem acesso direto).
// Segredos no painel da Vercel: CONECTA_MS_TENANT_ID, CONECTA_MS_CLIENT_ID, CONECTA_MS_CLIENT_SECRET.
import "server-only";

const GRAPH = "https://graph.microsoft.com/v1.0";

export function sharepointConfigurado() {
  return !!(process.env.CONECTA_MS_TENANT_ID && process.env.CONECTA_MS_CLIENT_ID && process.env.CONECTA_MS_CLIENT_SECRET);
}

async function token(): Promise<string> {
  const corpo = new URLSearchParams({
    client_id: process.env.CONECTA_MS_CLIENT_ID!, client_secret: process.env.CONECTA_MS_CLIENT_SECRET!,
    scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials",
  });
  const r = await fetch(`https://login.microsoftonline.com/${process.env.CONECTA_MS_TENANT_ID}/oauth2/v2.0/token`, { method: "POST", body: corpo, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("Microsoft 365 recusou o acesso do aplicativo (confira o registro no Azure).");
  return ((await r.json()) as { access_token: string }).access_token;
}

const caminhoUrl = (c: string) => c.split("/").map(encodeURIComponent).join("/");

/** Envia o arquivo para Intranet/<caminho> no site e devolve o id do item. Arquivos grandes vão em partes. */
export async function enviarSharePoint(site: string, caminho: string, bytes: Uint8Array): Promise<string> {
  const t = await token();
  const alvo = `${GRAPH}/sites/${encodeURIComponent(site)}/drive/root:/Intranet/${caminhoUrl(caminho)}`;
  if (bytes.length <= 4 * 1024 * 1024) {
    const r = await fetch(`${alvo}:/content?@microsoft.graph.conflictBehavior=replace`, {
      method: "PUT", headers: { authorization: `Bearer ${t}`, "content-type": "application/pdf" }, body: bytes as BodyInit, signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) throw new Error(`SharePoint recusou o arquivo (${r.status}).`);
    return ((await r.json()) as { id: string }).id;
  }
  const s = await fetch(`${alvo}:/createUploadSession`, {
    method: "POST", headers: { authorization: `Bearer ${t}`, "content-type": "application/json" },
    body: JSON.stringify({ item: { "@microsoft.graph.conflictBehavior": "replace" } }),
  });
  if (!s.ok) throw new Error(`SharePoint não abriu o envio (${s.status}).`);
  const { uploadUrl } = (await s.json()) as { uploadUrl: string };
  const parte = 5 * 320 * 1024; // múltiplo de 320 KiB, como o Graph pede
  let id = "";
  for (let i = 0; i < bytes.length; i += parte) {
    const pedaco = bytes.subarray(i, Math.min(i + parte, bytes.length));
    const r = await fetch(uploadUrl, { method: "PUT", body: pedaco as BodyInit, headers: {
      "content-length": String(pedaco.length), "content-range": `bytes ${i}-${i + pedaco.length - 1}/${bytes.length}` }, signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error(`SharePoint interrompeu o envio (${r.status}).`);
    if (r.status === 200 || r.status === 201) id = ((await r.json()) as { id: string }).id;
  }
  return id;
}
