// Entrada pelo passe: confere a assinatura (chave pública do sistema de origem cadastrada no banco), registra a
// pessoa na conta certa e devolve um código de uso único para o navegador abrir a sessão (verifyOtp).
// Nenhuma senha passa entre os sistemas; o passe vale até 5 minutos e só uma vez.
import { decodeJwt, importJWK, jwtVerify } from "jose";
import { lerPasse } from "@/dominios/passe/passe";
import { respostaErro, servico } from "@/lib/servidor/servico";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { passe } = (await req.json().catch(() => ({}))) as { passe?: string };
    if (!passe || passe.length > 4000) throw new Error("Link de entrada inválido. Abra a intranet de novo pelo sistema.");
    const iss = String(decodeJwt(passe).iss ?? "");
    const db = servico();
    const { data: sistema } = await db.from("sistemas_origem").select("chave_publica, ativo").eq("id", iss).maybeSingle();
    if (!sistema?.ativo || !sistema.chave_publica) throw new Error("Este sistema ainda não está ligado à intranet.");
    const chave = await importJWK(JSON.parse(sistema.chave_publica), "ES256");
    const { payload } = await jwtVerify(passe, chave, { algorithms: ["ES256"], audience: "conecta", issuer: iss }).catch(() => {
      throw new Error("Link de entrada inválido ou vencido. Abra a intranet de novo pelo sistema.");
    });
    const p = lerPasse(payload as Record<string, unknown>, Math.floor(Date.now() / 1000));

    // conta de login (uma por e-mail; a mesma pessoa pode estar em várias empresas)
    const criado = await db.auth.admin.createUser({ email: p.email, email_confirm: true, user_metadata: { nome: p.nome } });
    if (criado.error && !/already|registered|exists/i.test(criado.error.message)) throw new Error("Não foi possível preparar o acesso.");
    const link = await db.auth.admin.generateLink({ type: "magiclink", email: p.email });
    if (link.error || !link.data.user) throw new Error("Não foi possível preparar o acesso.");

    const { error } = await db.rpc("entrada_registrar", {
      p: {
        sistema: p.sistema, jti: p.jti, expira_em: p.expiraEm.toISOString(), user_id: link.data.user.id,
        conta_externa: p.contaExterna, conta_nome: p.contaNome, id_externo: p.idExterno, nome: p.nome, email: p.email,
        setor: p.setor, cargo: p.cargo, papel: p.papel,
      },
    });
    if (error) throw new Error(error.message);
    return Response.json({ token_hash: link.data.properties.hashed_token }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return respostaErro(e);
  }
}
