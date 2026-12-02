// Edge Function ledgra-equipe (HUB-MDC · Módulos do Ledgra por pessoa chegam ao Ledgra, migração 133).
//
//   POST { org, user? }  →  { resultados: [{ email, situacao, motivo? }] }
//
// Quem pode: administrador da organização (public.ledgra_equipe_para_enviar confere com o login de quem chamou e diz
// quais módulos valem para cada pessoa). Sem `user`, manda a equipe ativa inteira ("Atualizar no Ledgra").
// Para cada pessoa chama o Ledgra (/api/public/hub/equipe-modulos, código de integração do Vault, como a ledgra-entrar)
// com nome, perfil (pelo setor) e módulos; o Ledgra troca a Equipe MDC da pessoa (20261741: áreas, Auditor,
// Legislação e Cofre) e responde a situação.
import { createClient } from "@supabase/supabase-js";
import { chavePublica, chaveSecreta } from "../_compartilhado/chaves.ts";

const ORIGENS = [
  "https://mdcassessoria.com",
  "https://www.mdcassessoria.com",
  "https://hub.mdcassessoria.com",
  "https://mdc-tarefas.vercel.app",
];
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
const UUID = /^[0-9a-f-]{36}$/i;

Deno.serve(async (req) => {
  const h = cabecalhos(req);
  const json = (status: number, corpo: unknown) =>
    new Response(JSON.stringify(corpo), { status, headers: { ...h, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return json(405, { erro: "Método não suportado." });
  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { erro: "Faça login." });

  const usuario = createClient(Deno.env.get("SUPABASE_URL")!, chavePublica(), {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  });
  const corpo = (await req.json().catch(() => null)) as { org?: unknown; user?: unknown } | null;
  const org = String(corpo?.org ?? "");
  const alvo = corpo?.user == null ? null : String(corpo.user);
  if (!UUID.test(org)) return json(400, { erro: "Organização não informada." });
  if (alvo !== null && !UUID.test(alvo)) return json(400, { erro: "Pessoa não informada." });

  const { data: pessoas, error } = await usuario.rpc("ledgra_equipe_para_enviar", { p_org: org, p_user: alvo });
  if (error) return json(403, { erro: error.message.includes("administradores") ? error.message : "Não foi possível ler os acessos." });
  const lista = (pessoas ?? []) as { email: string; nome: string | null; perfil: string | null; modulos: string[] }[];
  if (lista.length === 0) return json(200, { resultados: [] });

  const servico = createClient(Deno.env.get("SUPABASE_URL")!, chaveSecreta(), { auth: { persistSession: false } });
  const { data: token, error: eToken } = await servico.rpc("integracao_token_ler", { p_sistema: "ledgra" });
  if (eToken || !token) return json(500, { erro: "A ligação com o Ledgra não está configurada no HUB." });
  const base = (Deno.env.get("LEDGRA_URL") ?? "https://ledgra.com.br").replace(/\/+$/, "");

  const resultados: { email: string; situacao: string; motivo?: string }[] = [];
  for (const p of lista.slice(0, 100)) {
    try {
      const r = await fetch(`${base}/api/public/hub/equipe-modulos`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-hub-sistema": "hub", "x-hub-integracao": String(token) },
        body: JSON.stringify({ email: p.email, nome: p.nome, perfil: p.perfil, modulos: p.modulos }),
        signal: AbortSignal.timeout(15_000),
      });
      const resp = (await r.json().catch(() => null)) as { situacao?: unknown; motivo?: unknown } | null;
      if (!r.ok || typeof resp?.situacao !== "string") {
        if (r.status === 401) console.error("o Ledgra recusou o código de integração do HUB");
        resultados.push({ email: p.email, situacao: "erro", motivo: "O Ledgra não respondeu agora." });
      } else {
        resultados.push({
          email: p.email,
          situacao: resp.situacao,
          ...(typeof resp.motivo === "string" ? { motivo: resp.motivo } : {}),
        });
      }
    } catch {
      resultados.push({ email: p.email, situacao: "erro", motivo: "O Ledgra não respondeu agora." });
    }
  }
  return json(200, { resultados });
});
