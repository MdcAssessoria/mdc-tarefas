// Pessoas da intranet (chegam pelo HUB/EXato/Ledgra): setor, funções (do cargo e extras), biblioteca completa.
"use client";
import { useCallback, useMemo, useState } from "react";
import { Pencil, Save, Users, X } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtDataHora } from "@/lib/formato";
import { BarraLista, BotaoAcao, Cabecalho, Chip, EstadoLista, Mensagem, Modal, contem } from "@/components/ui";

interface Pessoa { id: string; nome: string; email: string | null; papel: string; setor_id: string | null; setor_texto: string | null; cargo_texto: string | null;
  biblioteca_completa: boolean; ativa: boolean; ultima_entrada: string | null; sistema_id: string | null; setor: { nome: string } | null;
  funcoes: { origem: string; funcao: { id: string; nome: string } }[] }

export default function Pessoas() {
  const [busca, setBusca] = useState("");
  const [edit, setEdit] = useState<Pessoa | null>(null);
  const [erro] = useState<string | null>(null);
  const { dados, erro: e2, carregando, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const [pessoas, setores, funcoes] = await Promise.all([
      db.from("pessoas").select("*, setor:setores(nome), funcoes:pessoa_funcoes(origem, funcao:funcoes(id, nome))").order("nome"),
      db.from("setores").select("id, nome").eq("ativo", true).order("numero"),
      db.from("funcoes").select("id, nome").eq("ativa", true).order("nome"),
    ]);
    return { pessoas: exigir(pessoas) as unknown as Pessoa[], setores: exigir(setores) as { id: string; nome: string }[], funcoes: exigir(funcoes) as { id: string; nome: string }[] };
  }, []));
  const linhas = useMemo(() => (dados?.pessoas ?? []).filter((p) => contem(p.nome, busca) || contem(p.email, busca) || contem(p.cargo_texto, busca)), [dados, busca]);

  return (
    <>
      <Cabecalho icone={<Users size={20} />} titulo="Pessoas" sub="Quem entrou na intranet pelos sistemas da empresa" />
      <BarraLista busca={busca} aoBuscar={setBusca} nome="pessoas" titulo="Pessoas da intranet" linhas={linhas}
        colunas={[{ titulo: "Nome", valor: (p) => p.nome, largura: 24 }, { titulo: "E-mail", valor: (p) => p.email, largura: 24 },
          { titulo: "Setor", valor: (p) => p.setor?.nome ?? p.setor_texto, largura: 16 }, { titulo: "Cargo", valor: (p) => p.cargo_texto, largura: 18 },
          { titulo: "Funções", valor: (p) => p.funcoes.map((f) => f.funcao.nome).join(", "), largura: 24 }, { titulo: "Papel", valor: (p) => p.papel, largura: 10 }]} />
      {erro && <div className="mb-3"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      <EstadoLista carregando={carregando} erro={e2} vazio={!linhas.length} vazioTexto="Ninguém entrou ainda. As pessoas aparecem quando abrem a intranet pelo sistema.">
        <div className="overflow-x-auto rounded-xl border border-borda bg-white">
          <table className="tabela">
            <thead><tr><th>Pessoa</th><th>Setor / cargo</th><th>Funções</th><th>Última entrada</th><th /></tr></thead>
            <tbody>{linhas.map((p) => (
              <tr key={p.id}>
                <td><b className="font-medium">{p.nome}</b><div className="text-xs text-suave">{p.email} · {p.papel}</div>{!p.ativa && <Chip tom="cinza">Sem acesso</Chip>}</td>
                <td>{p.setor?.nome ?? <span className="text-ambar">{p.setor_texto ?? "—"} (sem setor)</span>}<div className="text-xs text-suave">{p.cargo_texto}</div></td>
                <td>{p.funcoes.length ? p.funcoes.map((f) => <span key={f.funcao.id} className="mr-1"><Chip tom={f.origem === "cargo" ? "azul" : "verde"}>{f.funcao.nome}</Chip></span>) : <span className="text-xs text-ambar">sem função</span>}</td>
                <td className="text-xs">{fmtDataHora(p.ultima_entrada)}</td>
                <td><button className="btn-acao" onClick={() => setEdit(p)}><Pencil size={12} />Ajustar</button></td>
              </tr>))}</tbody>
          </table>
        </div>
      </EstadoLista>
      {edit && dados && <Ajuste pessoa={edit} setores={dados.setores} funcoes={dados.funcoes} aoFechar={() => setEdit(null)} aoSalvar={() => { setEdit(null); recarregar(); }} />}
    </>
  );
}

function Ajuste({ pessoa, setores, funcoes, aoFechar, aoSalvar }: { pessoa: Pessoa; setores: { id: string; nome: string }[]; funcoes: { id: string; nome: string }[]; aoFechar: () => void; aoSalvar: () => void }) {
  const doCargo = new Set(pessoa.funcoes.filter((f) => f.origem === "cargo").map((f) => f.funcao.id));
  const [setor, setSetor] = useState(pessoa.setor_id ?? "");
  const [extras, setExtras] = useState(new Set(pessoa.funcoes.filter((f) => f.origem === "manual").map((f) => f.funcao.id)));
  const [completa, setCompleta] = useState(pessoa.biblioteca_completa);
  const [erro, setErro] = useState<string | null>(null);
  return (
    <Modal titulo={`Ajustar ${pessoa.nome}`} aberto aoFechar={aoFechar} largura="2xl"
      rodape={<><BotaoAcao icone={<Save size={16} />} aoClicar={async () => {
        try { await rpc("pessoa_ajustar", { p_pessoa: pessoa.id, p: { setor_id: setor || null, funcoes_manuais: [...extras], biblioteca_completa: completa } }); aoSalvar(); }
        catch (e) { setErro(traduzirErro(e)); }
      }}>Salvar</BotaoAcao><button className="btn" onClick={aoFechar}><X size={14} />Voltar</button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="campo"><span>Setor</span><select className="entrada" value={setor} onChange={(e) => setSetor(e.target.value)}>
          <option value="">Sem setor</option>{setores.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
        <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" checked={completa} onChange={(e) => setCompleta(e.target.checked)} />Biblioteca completa (consulta aberta de todos os setores)</label>
        <fieldset className="sm:col-span-2"><legend className="mb-2 text-sm font-medium text-suave">Funções (as do cargo vêm sozinhas; marque as extras, ex.: quem cobre férias)</legend>
          <div className="flex flex-wrap gap-2">{funcoes.map((f) => {
            const cargo = doCargo.has(f.id); const on = cargo || extras.has(f.id);
            return <label key={f.id} className={`rounded-full px-3 py-1 text-xs ring-1 ${on ? "bg-marca text-white ring-marca" : "ring-borda"} ${cargo ? "opacity-70" : "cursor-pointer"}`}>
              <input type="checkbox" className="sr-only" disabled={cargo} checked={on} onChange={() => { const n = new Set(extras); if (n.has(f.id)) n.delete(f.id); else n.add(f.id); setExtras(n); }} />
              {f.nome}{cargo && " (cargo)"}</label>;
          })}</div></fieldset>
        {erro && <div className="sm:col-span-2"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      </div>
    </Modal>
  );
}
