// Cliente com a chave de serviço: SÓ no servidor, nunca devolvido ao navegador. Usado na entrada pelo passe e na
// cópia para o SharePoint, onde a RLS de quem chamou não cobre.
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function servico() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Servidor sem configuração do banco (cadastre as variáveis no painel da Vercel).");
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Erro de negócio passa; o resto vira mensagem genérica (sem dado pessoal no log). */
export function respostaErro(e: unknown, status = 400) {
  const msg = e instanceof Error ? e.message : String(e);
  const negocio = /^[A-ZÀ-Ú]/.test(msg) && !/fetch|ECONN|undefined|null/.test(msg);
  if (!negocio) console.error("erro interno:", msg.slice(0, 200));
  return Response.json({ erro: negocio ? msg : "Não foi possível concluir agora. Tente de novo." },
    { status, headers: { "cache-control": "no-store" } });
}
