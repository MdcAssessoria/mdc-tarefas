// Edge Function: cadastro do certificado digital A1 da organização (só administradores).
// O arquivo .pfx e a senha ficam criptografados no Supabase Vault; nunca voltam para o navegador.
import { createClient } from "@supabase/supabase-js";
import { lerCertificado } from "./cert.ts";
import { chaveSecreta, chavePublica } from "../_compartilhado/chaves.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
};
const json = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { erro: "Faça login." });
  const url = Deno.env.get("SUPABASE_URL")!;
  const usuario = createClient(url, chavePublica(), { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const servico = createClient(url, chaveSecreta(), { auth: { persistSession: false } });
  const { data: u } = await usuario.auth.getUser();
  if (!u?.user) return json(401, { erro: "Sessão expirada. Entre de novo." });

  const ehAdmin = async (org: string) => {
    const { data } = await servico.from("membros").select("papel,ativo").eq("org_id", org).eq("user_id", u.user!.id).maybeSingle();
    return !!data && data.ativo && data.papel === "admin";
  };

  if (req.method === "DELETE") {
    const params = new URL(req.url).searchParams;
    const org = params.get("org") ?? "";
    const contador = params.get("tipo") === "contador";
    if (!(await ehAdmin(org))) return json(403, { erro: "Só administradores podem remover o certificado." });
    const { error } = await servico.rpc(contador ? "cert_contador_remover" : "cert_remover", { p_org: org, p_user: u.user.id });
    if (error) return json(500, { erro: "Não foi possível remover o certificado." });
    return json(200, { ok: true });
  }
  if (req.method !== "POST") return json(405, { erro: "Método não suportado." });

  const form = await req.formData().catch(() => null);
  const org = String(form?.get("org") ?? "");
  const senha = String(form?.get("senha") ?? "");
  const arq = form?.get("arquivo");
  // tipo "contador" = e-CPF do contador responsável (migração 146); sem tipo = e-CNPJ da organização (013)
  const contador = String(form?.get("tipo") ?? "") === "contador";
  const crc = String(form?.get("crc") ?? "").trim().slice(0, 40);
  if (!(await ehAdmin(org))) return json(403, { erro: "Só administradores podem cadastrar o certificado." });
  if (!(arq instanceof File) || arq.size === 0) return json(400, { erro: "Selecione o arquivo .pfx ou .p12 do certificado A1." });
  if (arq.size > 50_000) return json(400, { erro: "Arquivo grande demais para um certificado A1." });
  const pfx = new Uint8Array(await arq.arrayBuffer());

  let info;
  try {
    info = lerCertificado(pfx, senha);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    return json(400, { erro: /password|mac|decrypt|Invalid/i.test(msg) ? "Senha incorreta ou arquivo inválido." : msg });
  }
  if (contador && info.tipo_documento !== "cpf")
    return json(400, { erro: "Este certificado não é de pessoa física (e-CPF). Para o e-CNPJ da organização, use o outro cartão." });
  if (crc.length < 5)
    return json(400, { erro: contador ? "Informe o CRC do contador (ex.: 1SP346098-O/0)." : "Informe o CRC do escritório (ex.: 2SP012345/O-0)." });
  if (new Date(info.valido_ate) < new Date()) return json(400, { erro: `Este certificado venceu em ${info.valido_ate.slice(0, 10).split("-").reverse().join("/")}.` });

  let b64 = "";
  for (let i = 0; i < pfx.length; i += 0x8000) b64 += String.fromCharCode(...pfx.subarray(i, i + 0x8000));
  const { error } = contador
    ? await servico.rpc("cert_contador_salvar", { p_org: org, p_user: u.user.id, p_pfx: btoa(b64), p_senha: senha, p_info: { ...info, crc } })
    : await servico.rpc("cert_salvar", { p_org: org, p_user: u.user.id, p_pfx: btoa(b64), p_senha: senha, p_info: info });
  // CRC do escritório no e-CNPJ (migração 146): sai no quadro de assinatura quando o e-CNPJ assina como contador
  if (!error && !contador) await servico.rpc("cert_crc_definir", { p_org: org, p_crc: crc });
  if (error) {
    console.error(error);
    return json(500, { erro: "Não foi possível guardar o certificado." });
  }
  return json(200, { ok: true, certificado: info });
});
