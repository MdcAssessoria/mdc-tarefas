// Funções (papel no trabalho, por setor) e o de-para cargo → função: o cargo que vem do HUB/EXato/Ledgra cai numa
// função, e a pessoa recebe sozinha as leituras obrigatórias dela.
"use client";
import { useCallback, useState } from "react";
import { Link2, Network, Pencil, Plus, Save, X } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { BotaoAcao, Cabecalho, Chip, EstadoLista, JanelaMotivo, Mensagem, Modal } from "@/components/ui";

interface Funcao { id?: string; nome: string; setor_id: string | null; ativa?: boolean; setor?: { nome: string } | null }

export default function Funcoes() {
  const [edit, setEdit] = useState<Funcao | null>(null);
  const [inativar, setInativar] = useState<Funcao | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { dados, erro: e2, carregando, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const [funcoes, setores, depara, sem] = await Promise.all([
      db.from("funcoes").select("id, nome, setor_id, ativa, setor:setores(nome)").order("nome"),
      db.from("setores").select("id, nome").eq("ativo", true).order("numero"),
      db.from("cargo_funcoes").select("cargo, funcao_id").order("cargo"),
      db.rpc("cargos_sem_funcao"),
    ]);
    return { funcoes: exigir(funcoes) as unknown as Funcao[], setores: exigir(setores) as { id: string; nome: string }[],
      depara: exigir(depara) as { cargo: string; funcao_id: string }[], sem: exigir(sem) as { cargo: string; pessoas: number }[] };
  }, []));
  const ativas = (dados?.funcoes ?? []).filter((f) => f.ativa);
  async function ligar(cargo: string, funcao: string) {
    setErro(null);
    try { await rpc("cargo_funcao_definir", { p_cargo: cargo, p_funcao: funcao || null }); recarregar(); } catch (e) { setErro(traduzirErro(e)); }
  }

  return (
    <>
      <Cabecalho icone={<Network size={20} />} titulo="Funções e cargos" sub="A função decide o que cada pessoa precisa ler"
        acoes={<button className="btn-primario" onClick={() => setEdit({ nome: "", setor_id: null })}><Plus size={16} />Nova função</button>} />
      {erro && <div className="mb-3"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 font-semibold text-marca">Funções</h2>
          <EstadoLista carregando={carregando} erro={e2} vazio={!dados?.funcoes.length} vazioTexto="Nenhuma função cadastrada. Ex.: Analista Fiscal, Assistente de DP, Gestor de Setor.">
            <div className="overflow-x-auto rounded-xl border border-borda bg-white">
              <table className="tabela"><tbody>{dados?.funcoes.map((f) => (
                <tr key={f.id}>
                  <td><b className="font-medium">{f.nome}</b><div className="text-xs text-suave">{f.setor?.nome ?? "Todos os setores"}</div></td>
                  <td>{!f.ativa && <Chip tom="cinza">Inativa</Chip>}</td>
                  <td className="text-right">
                    <button className="btn-acao" onClick={() => setEdit(f)}><Pencil size={12} />Editar</button>
                    {f.ativa ? <button className="btn-acao" onClick={() => setInativar(f)}>Inativar</button>
                      : <button className="btn-acao" onClick={async () => { await rpc("funcao_ativar", { p_id: f.id, p_ativa: true, p_motivo: null }).catch((e) => setErro(traduzirErro(e))); recarregar(); }}>Reativar</button>}
                  </td>
                </tr>))}</tbody></table>
            </div>
          </EstadoLista>
        </section>
        <section>
          <h2 className="mb-2 flex items-center gap-2 font-semibold text-marca"><Link2 size={18} />Cargo → função</h2>
          {!!dados?.sem.length && <div className="mb-3"><Mensagem tipo="aviso">{dados.sem.length} cargo(s) chegaram dos sistemas sem função. Ligue abaixo para as pessoas receberem as leituras.</Mensagem></div>}
          <div className="space-y-2">
            {[...(dados?.sem ?? []).map((x) => ({ cargo: x.cargo, funcao_id: "", pessoas: x.pessoas })), ...(dados?.depara ?? []).map((x) => ({ ...x, pessoas: 0 }))].map((x) => (
              <label key={x.cargo} className="cartao flex items-center justify-between gap-3 p-3 text-sm">
                <span><b className="font-medium capitalize">{x.cargo}</b>{x.pessoas > 0 && <span className="block text-xs text-ambar">{x.pessoas} pessoa(s) sem função</span>}</span>
                <select className="entrada w-52" value={x.funcao_id} onChange={(e) => ligar(x.cargo, e.target.value)}>
                  <option value="">Sem função</option>{ativas.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
                </select>
              </label>
            ))}
            {!dados?.sem.length && !dados?.depara.length && <p className="text-sm text-suave">Os cargos aparecem aqui quando as pessoas entram pela primeira vez pelo HUB, EXato ou Ledgra.</p>}
          </div>
        </section>
      </div>
      {edit && (
        <Modal titulo={edit.id ? "Editar função" : "Nova função"} aberto aoFechar={() => setEdit(null)} largura="lg"
          rodape={<><BotaoAcao form="form-funcao" tipo="submit" icone={<Save size={16} />}>Salvar</BotaoAcao><button className="btn" onClick={() => setEdit(null)}><X size={14} />Voltar</button></>}>
          <form id="form-funcao" className="grid gap-3" onSubmit={async (e) => {
            e.preventDefault();
            try { await rpc("funcao_salvar", { p: { id: edit.id, nome: edit.nome, setor_id: edit.setor_id } }); setEdit(null); recarregar(); } catch (er) { setErro(traduzirErro(er)); setEdit(null); }
          }}>
            <label className="campo"><span>Nome da função</span><input className="entrada" required value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} /></label>
            <label className="campo"><span>Setor</span><select className="entrada" value={edit.setor_id ?? ""} onChange={(e) => setEdit({ ...edit, setor_id: e.target.value || null })}>
              <option value="">Todos os setores</option>{dados?.setores.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
          </form>
        </Modal>
      )}
      <JanelaMotivo aberto={!!inativar} aoFechar={() => setInativar(null)} titulo={`Inativar ${inativar?.nome ?? ""}`} rotulo="Inativar"
        texto="A função sai das listas e do de-para. As ciências já registradas ficam guardadas."
        aoConfirmar={async (m) => { try { await rpc("funcao_ativar", { p_id: inativar?.id, p_ativa: false, p_motivo: m }); recarregar(); return true; } catch (e) { setErro(traduzirErro(e)); return false; } }} />
    </>
  );
}
