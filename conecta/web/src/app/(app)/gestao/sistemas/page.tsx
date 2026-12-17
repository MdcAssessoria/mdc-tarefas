// Sistemas ligados (HUB, EXato, Ledgra): gera o par de chaves no navegador, guarda só a PÚBLICA no banco e mostra a
// privada uma única vez para o administrador colar no painel da Vercel do outro sistema. E liga a empresa daqui ao
// código da empresa no outro sistema.
"use client";
import { useCallback, useState } from "react";
import { Copy, KeyRound, Link2, Save } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtDataHora } from "@/lib/formato";
import { BotaoAcao, Cabecalho, Chip, EstadoLista, Mensagem, Modal } from "@/components/ui";

interface Sistema { id: string; nome: string; chave_publica: string | null; atualizado_em: string }

export default function Sistemas() {
  const [privada, setPrivada] = useState<{ sistema: string; chave: string } | null>(null);
  const [vinculo, setVinculo] = useState({ sistema: "hub-mdc", codigo: "" });
  const [msg, setMsg] = useState<{ tipo: "erro" | "ok"; t: string } | null>(null);
  const { dados, erro, carregando, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const [s, v] = await Promise.all([db.from("sistemas_origem").select("*").order("nome"), db.from("conta_vinculos").select("sistema_id, conta_externa")]);
    return { sistemas: exigir(s) as Sistema[], vinculos: exigir(v) as { sistema_id: string; conta_externa: string }[] };
  }, []));

  async function gerar(sistema: string) {
    setMsg(null);
    try {
      const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      const pub = await crypto.subtle.exportKey("jwk", par.publicKey);
      const priv = await crypto.subtle.exportKey("jwk", par.privateKey);
      await rpc("sistema_chave_salvar", { p_sistema: sistema, p_chave: JSON.stringify({ kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y }) });
      setPrivada({ sistema, chave: JSON.stringify({ kty: priv.kty, crv: priv.crv, x: priv.x, y: priv.y, d: priv.d }) });
      recarregar();
    } catch (e) { setMsg({ tipo: "erro", t: traduzirErro(e) }); }
  }

  return (
    <>
      <Cabecalho icone={<KeyRound size={20} />} titulo="Sistemas ligados" sub="Entrada sem senha pelo HUB, EXato e Ledgra" />
      {msg && <div className="mb-3"><Mensagem tipo={msg.tipo}>{msg.t}</Mensagem></div>}
      <EstadoLista carregando={carregando} erro={erro} vazio={!dados?.sistemas.length} vazioTexto="Nenhum sistema.">
        <div className="grid gap-3 md:grid-cols-3">
          {dados?.sistemas.map((x) => (
            <div key={x.id} className="cartao space-y-2">
              <p className="font-semibold text-marca">{x.nome}</p>
              {x.chave_publica ? <Chip tom="verde">Chave cadastrada · {fmtDataHora(x.atualizado_em)}</Chip> : <Chip tom="cinza">Sem chave</Chip>}
              <div className="text-xs text-suave">Empresa(s) ligada(s): {dados.vinculos.filter((v) => v.sistema_id === x.id).map((v) => v.conta_externa).join(", ") || "nenhuma"}</div>
              <BotaoAcao classe="btn w-full" icone={<KeyRound size={14} />} aoClicar={() => gerar(x.id)}>{x.chave_publica ? "Trocar chave" : "Gerar chave"}</BotaoAcao>
            </div>
          ))}
        </div>
      </EstadoLista>
      <section className="cartao mt-6 max-w-xl space-y-3">
        <h2 className="flex items-center gap-2 font-semibold text-marca"><Link2 size={18} />Ligar esta empresa a outro sistema</h2>
        <p className="text-sm text-suave">Informe o código da empresa no outro sistema (o mesmo que ele manda no passe). Sem isso, a primeira entrada cria uma empresa nova na intranet.</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="campo"><span>Sistema</span><select className="entrada" value={vinculo.sistema} onChange={(e) => setVinculo({ ...vinculo, sistema: e.target.value })}>
            {dados?.sistemas.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
          <label className="campo"><span>Código da empresa lá</span><input className="entrada" required value={vinculo.codigo} onChange={(e) => setVinculo({ ...vinculo, codigo: e.target.value })} /></label>
        </div>
        <BotaoAcao icone={<Save size={16} />} desabilitado={!vinculo.codigo.trim()} aoClicar={async () => {
          try { await rpc("conta_vincular", { p_sistema: vinculo.sistema, p_conta_externa: vinculo.codigo }); setMsg({ tipo: "ok", t: "Empresa ligada." }); recarregar(); }
          catch (e) { setMsg({ tipo: "erro", t: traduzirErro(e) }); }
        }}>Ligar</BotaoAcao>
      </section>
      {privada && (
        <Modal titulo="Chave privada — aparece só agora" aberto aoFechar={() => setPrivada(null)} largura="2xl"
          rodape={<><button className="btn-primario" onClick={() => navigator.clipboard.writeText(privada.chave)}><Copy size={16} />Copiar chave</button>
            <button className="btn" onClick={() => setPrivada(null)}>Já guardei, fechar</button></>}>
          <Mensagem tipo="aviso">Cole nos segredos do sistema <b>{privada.sistema}</b> com o nome <code>CONECTA_CHAVE_PRIVADA</code> (no HUB: Supabase › Edge Functions › Secrets). Esta chave não fica guardada aqui: se perder, gere outra.</Mensagem>
          <textarea readOnly className="entrada mt-3 h-28 font-mono text-xs" value={privada.chave} onFocus={(e) => e.target.select()} />
        </Modal>
      )}
    </>
  );
}
