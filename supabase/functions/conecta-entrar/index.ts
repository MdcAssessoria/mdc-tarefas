// Edge Function conecta-entrar (HUB-MDC → Intranet Ledgra Conecta).
//
//   POST { org }  →  { url }   url = <intranet>/entrar#passe=<jwt>
//
// Monta o passe de quem está logado no HUB (nome, e-mail, setor, perfil como cargo e papel) e assina com a chave
// privada ES256 gerada na própria intranet (Administração › Sistemas ligados) e guardada SÓ no segredo
// CONECTA_CHAVE_PRIVADA desta Função. O passe vale 2 minutos e uma vez. Endereço da intranet: segredo CONECTA_URL.
// Papel: admin do HUB → admin; gestor → gestor; analista → leitor; TV não entra.
import { createClient } from "@supabase/supabase-js";
import { importJWK, SignJWT } from "jose";
import { chavePublica } from "../_compartilhado/chaves.ts";

const ORIGENS = ["https://mdcassessoria.com", "https://www.mdcassessoria.com", "https://hub.mdcassessoria.com", "https://mdc-tarefas.vercel.app"];
const PAPEIS: Record<string, string> = { admin: "admin", gestor: "gestor", analista: "leitor" };
const cabecalhos = (req: Request) => {
  const origem = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGENS.includes(origem) ? origem : ORIGENS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
};

Deno.serve(async (req) => {
  const h = cabecalhos(req);
  const json = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { ...h, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return json(405, { erro: "Método não suportado." });
  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { erro: "Faça login." });

  const chaveBruta = Deno.env.get("CONECTA_CHAVE_PRIVADA");
  const base = (Deno.env.get("CONECTA_URL") ?? "").replace(/\/+$/, "");
  if (!chaveBruta || !/^https:\/\//.test(base)) return json(500, { erro: "A intranet ainda não está ligada ao HUB (falta configurar a chave e o endereço)." });

  const usuario = createClient(Deno.env.get("SUPABASE_URL")!, chavePublica(), { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await usuario.auth.getUser();
  if (!u?.user?.email) return json(401, { erro: "Sessão expirada. Entre de novo." });
  const corpo = (await req.json().catch(() => null)) as { org?: unknown } | null;
  const org = String(corpo?.org ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(org)) return json(400, { erro: "Organização não informada." });

  // lido com o login da própria pessoa (a RLS do HUB decide o que ela enxerga)
  const { data: m } = await usuario.from("membros")
    .select("nome, email, papel, ativo, setor:setores(nome), perfil:hub_perfis(nome), org:organizacoes(nome)")
    .eq("org_id", org).eq("user_id", u.user.id).maybeSingle();
  const membro = m as null | { nome: string; email: string | null; papel: string; ativo: boolean; setor: { nome: string } | null;
    perfil: { nome: string } | null; org: { nome: string } | null };
  if (!membro?.ativo) return json(403, { erro: "Você não está ativo nesta empresa do HUB." });
  const papel = PAPEIS[membro.papel];
  if (!papel) return json(403, { erro: "Este acesso não entra na intranet." });

  try {
    const chave = await importJWK(JSON.parse(chaveBruta), "ES256");
    const agora = Math.floor(Date.now() / 1000);
    const passe = await new SignJWT({
      conta: org, conta_nome: membro.org?.nome ?? "MDC Assessoria", nome: membro.nome, email: (membro.email ?? u.user.email).toLowerCase(),
      setor: membro.setor?.nome ?? null, cargo: membro.perfil?.nome ?? null, papel,
    })
      .setProtectedHeader({ alg: "ES256" }).setIssuer("hub-mdc").setAudience("conecta").setSubject(u.user.id)
      .setIssuedAt(agora).setExpirationTime(agora + 120).setJti(crypto.randomUUID())
      .sign(chave);
    return json(200, { url: `${base}/entrar#passe=${passe}` });
  } catch {
    console.error("conecta-entrar: chave privada inválida");
    return json(500, { erro: "A chave da intranet configurada no HUB está inválida. Gere outra em Sistemas ligados." });
  }
});
