// Cliente do Supabase no navegador. A chave pública vai para o navegador por natureza; a segurança está na RLS
// e nas funções do banco (supabase/migrations). Endereço e chave vêm do painel da Vercel.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "";

let cliente: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!cliente) cliente = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  return cliente;
}

/** Chama uma função do banco e devolve o resultado ou lança o erro já em português. */
export async function rpc<T = unknown>(nome: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase().rpc(nome, args);
  if (error) throw new Error(traduzir(error.message));
  return data as T;
}

/** Erro técnico vira frase para o usuário; erro de negócio do banco já vem em português. */
export function traduzir(msg: string | undefined): string {
  const m = msg ?? "";
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Sem conexão com o servidor. Confira a internet e tente de novo.";
  if (/JWT|token is expired|not authenticated/i.test(m)) return "Sua sessão terminou. Abra a intranet de novo pelo sistema.";
  if (/permission denied|row-level security/i.test(m)) return "Você não tem permissão para isso.";
  if (/duplicate key/i.test(m)) return "Já existe um registro igual.";
  return m || "Algo deu errado. Tente de novo.";
}

export function traduzirErro(e: unknown): string {
  return traduzir(e instanceof Error ? e.message : String(e));
}
