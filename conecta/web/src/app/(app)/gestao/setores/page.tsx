// Setores da empresa (número de duas casas e sigla de 2 a 4 letras): ordem da biblioteca, códigos dos documentos e
// pastas do SharePoint. Só o administrador cadastra.
"use client";
import { useCallback, useState } from "react";
import { Building2, Pencil, Plus, Save, X } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { BotaoAcao, Cabecalho, Chip, EstadoLista, JanelaMotivo, Mensagem, Modal } from "@/components/ui";

interface Setor { id?: string; numero: number | string; sigla: string; nome: string; ativo?: boolean }
const SUGERIDOS: Setor[] = [
  { numero: 1, sigla: "INS", nome: "Institucional" }, { numero: 2, sigla: "DIR", nome: "Diretoria e Administração" },
  { numero: 3, sigla: "CON", nome: "Contábil" }, { numero: 4, sigla: "FIS", nome: "Fiscal" }, { numero: 5, sigla: "DP", nome: "Departamento Pessoal" },
  { numero: 6, sigla: "FIN", nome: "Financeiro" }, { numero: 7, sigla: "RH", nome: "RH" }, { numero: 8, sigla: "JUR", nome: "Jurídico" },
  { numero: 9, sigla: "COM", nome: "Comercial" }, { numero: 10, sigla: "TI", nome: "Sistemas e TI" },
];

export default function Setores() {
  const [edit, setEdit] = useState<Setor | null>(null);
  const [inativar, setInativar] = useState<Setor | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { dados, erro: e2, carregando, recarregar } = useConsulta(useCallback(async () =>
    exigir(await supabase().from("setores").select("*").order("numero")) as Setor[], []));

  async function criarSugeridos() {
    setErro(null);
    try { for (const x of SUGERIDOS) await rpc("setor_salvar", { p: x }); recarregar(); } catch (e) { setErro(traduzirErro(e)); recarregar(); }
  }

  return (
    <>
      <Cabecalho icone={<Building2 size={20} />} titulo="Setores" sub="Ordem da biblioteca, código dos documentos e pastas do SharePoint"
        acoes={<button className="btn-primario" onClick={() => setEdit({ numero: (dados?.length ?? 0) + 1, sigla: "", nome: "" })}><Plus size={16} />Novo setor</button>} />
      {erro && <div className="mb-3"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      <EstadoLista carregando={carregando} erro={e2} vazio={!dados?.length} vazioTexto="Nenhum setor cadastrado."
        vazioAcao={<BotaoAcao classe="btn" icone={<Plus size={14} />} aoClicar={criarSugeridos}>Criar os 10 setores sugeridos</BotaoAcao>}>
        <div className="overflow-x-auto rounded-xl border border-borda bg-white">
          <table className="tabela">
            <thead><tr><th>Nº</th><th>Sigla</th><th>Setor</th><th>Situação</th><th /></tr></thead>
            <tbody>{dados?.map((x) => (
              <tr key={x.id}>
                <td>{String(x.numero).padStart(2, "0")}</td><td className="font-mono">{x.sigla}</td><td>{x.nome}</td>
                <td><Chip tom={x.ativo ? "verde" : "cinza"}>{x.ativo ? "Ativo" : "Inativo"}</Chip></td>
                <td className="text-right">
                  <button className="btn-acao" onClick={() => setEdit(x)}><Pencil size={12} />Editar</button>
                  {x.ativo ? <button className="btn-acao" onClick={() => setInativar(x)}>Inativar</button>
                    : <button className="btn-acao" onClick={async () => { try { await rpc("setor_ativar", { p_id: x.id, p_ativo: true, p_motivo: null }); recarregar(); } catch (e) { setErro(traduzirErro(e)); } }}>Reativar</button>}
                </td>
              </tr>))}</tbody>
          </table>
        </div>
      </EstadoLista>
      {edit && (
        <Modal titulo={edit.id ? "Editar setor" : "Novo setor"} aberto aoFechar={() => setEdit(null)} largura="lg"
          rodape={<><BotaoAcao form="form-setor" tipo="submit" icone={<Save size={16} />}>Salvar</BotaoAcao><button className="btn" onClick={() => setEdit(null)}><X size={14} />Voltar</button></>}>
          <form id="form-setor" className="grid grid-cols-3 gap-3" onSubmit={async (e) => {
            e.preventDefault();
            try { await rpc("setor_salvar", { p: edit }); setEdit(null); recarregar(); } catch (er) { setErro(traduzirErro(er)); setEdit(null); }
          }}>
            <label className="campo"><span>Número</span><input className="entrada" required inputMode="numeric" value={edit.numero} onChange={(e) => setEdit({ ...edit, numero: e.target.value.replace(/\D/g, "").slice(0, 2) })} /></label>
            <label className="campo"><span>Sigla</span><input className="entrada uppercase" required maxLength={4} value={edit.sigla} onChange={(e) => setEdit({ ...edit, sigla: e.target.value.toUpperCase().replace(/[^A-Z]/g, "") })} /></label>
            <label className="campo col-span-3"><span>Nome</span><input className="entrada" required value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} /></label>
            <p className="col-span-3 text-xs text-suave">A sigla entra no código dos documentos (ex.: FIS-POP-001) e não muda depois que o setor tem documento. O nome deve ser igual ao do setor no HUB/EXato/Ledgra para as pessoas caírem nele sozinhas.</p>
          </form>
        </Modal>
      )}
      <JanelaMotivo aberto={!!inativar} aoFechar={() => setInativar(null)} titulo={`Inativar ${inativar?.nome ?? ""}`} rotulo="Inativar"
        texto="O setor sai das listas. Só dá para inativar sem documentos vigentes."
        aoConfirmar={async (m) => { try { await rpc("setor_ativar", { p_id: inativar?.id, p_ativo: false, p_motivo: m }); recarregar(); return true; } catch (e) { setErro(traduzirErro(e)); return false; } }} />
    </>
  );
}
