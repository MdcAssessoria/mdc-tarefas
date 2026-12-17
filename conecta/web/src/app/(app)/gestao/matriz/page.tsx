// Matriz função × documento: em cada cruzamento, Obrigatório (gera leitura), Consulta (só mostra) ou nada.
// Gestor marca as funções do próprio setor; diretoria marca tudo.
"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { Grid3x3 } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { Cabecalho, EstadoLista, Mensagem, contem } from "@/components/ui";
import { ehDiretoria, useSessao } from "@/components/sessao";

const CICLO: Record<string, string | null> = { "": "consulta", consulta: "obrigatorio", obrigatorio: null };

export default function Matriz() {
  const s = useSessao();
  const [setor, setSetor] = useState(ehDiretoria(s) ? "" : s.setor_id ?? "");
  const [busca, setBusca] = useState("");
  const [msg, setMsg] = useState<{ tipo: "erro" | "ok"; t: string } | null>(null);
  const { dados, erro, carregando, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const [docs, funcoes, marcas, setores] = await Promise.all([
      db.from("documentos").select("id, codigo, titulo, setor_id").in("situacao", ["vigente", "revisao"]).order("codigo"),
      db.from("funcoes").select("id, nome, setor_id").eq("ativa", true).order("nome"),
      db.from("documento_funcoes").select("documento_id, funcao_id, modo"),
      db.from("setores").select("id, nome").eq("ativo", true).order("numero"),
    ]);
    const m = new Map<string, string>();
    for (const x of exigir(marcas) as { documento_id: string; funcao_id: string; modo: string }[]) m.set(`${x.documento_id}|${x.funcao_id}`, x.modo);
    return { docs: exigir(docs) as { id: string; codigo: string; titulo: string; setor_id: string }[],
      funcoes: exigir(funcoes) as { id: string; nome: string; setor_id: string | null }[], marcas: m, setores: exigir(setores) as { id: string; nome: string }[] };
  }, []));
  const funcoes = useMemo(() => (dados?.funcoes ?? []).filter((f) => !setor || f.setor_id === setor || f.setor_id === null), [dados, setor]);
  const docs = useMemo(() => (dados?.docs ?? []).filter((d) => contem(d.titulo, busca) || contem(d.codigo, busca)), [dados, busca]);
  const pode = (f: { setor_id: string | null }) => ehDiretoria(s) || f.setor_id === s.setor_id;

  async function marcar(doc: string, f: string, atual: string) {
    setMsg(null);
    try {
      const n = await rpc<number>("matriz_definir", { p_doc: doc, p_funcao: f, p_modo: CICLO[atual] });
      if (n) setMsg({ tipo: "ok", t: `${n} leitura(s) obrigatória(s) criada(s).` });
      recarregar();
    } catch (e) { setMsg({ tipo: "erro", t: traduzirErro(e) }); }
  }

  return (
    <>
      <Cabecalho icone={<Grid3x3 size={20} />} titulo="Matriz função × documento" sub="Clique na célula: vazio → Consulta → Obrigatório → vazio" />
      <div className="mb-3 flex flex-wrap gap-2">
        <input className="entrada max-w-xs" placeholder="Pesquisar documento…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Pesquisar" />
        <select className="entrada w-auto" value={setor} onChange={(e) => setSetor(e.target.value)} aria-label="Funções do setor">
          <option value="">Funções de todos os setores</option>{dados?.setores.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select>
      </div>
      {msg && <div className="mb-3"><Mensagem tipo={msg.tipo}>{msg.t}</Mensagem></div>}
      <EstadoLista carregando={carregando} erro={erro} vazio={!docs.length || !funcoes.length}
        vazioTexto={!funcoes.length ? "Cadastre as funções em Administração › Funções e cargos." : "Nenhum documento vigente ainda."}>
        <div className="overflow-x-auto rounded-xl border border-borda bg-white">
          <table className="tabela">
            <thead><tr><th className="sticky left-0 bg-fundo">Documento</th>{funcoes.map((f) => <th key={f.id} className="min-w-28 text-center normal-case">{f.nome}</th>)}</tr></thead>
            <tbody>{docs.map((d) => (
              <tr key={d.id}>
                <td className="sticky left-0 bg-white"><Link href={`/biblioteca/${d.id}`} className="font-medium text-marca hover:underline">{d.titulo}</Link><div className="font-mono text-xs text-suave">{d.codigo}</div></td>
                {funcoes.map((f) => {
                  const m = dados!.marcas.get(`${d.id}|${f.id}`) ?? "";
                  return (
                    <td key={f.id} className="text-center">
                      <button disabled={!pode(f)} onClick={() => marcar(d.id, f.id, m)} title={pode(f) ? "Clique para mudar" : "Função de outro setor"}
                        className={`w-24 rounded-md px-2 py-1 text-xs font-medium ring-1 disabled:opacity-40 ${m === "obrigatorio" ? "bg-marca text-white ring-marca" : m === "consulta" ? "bg-destaque-claro text-destaque ring-destaque" : "ring-borda text-suave"}`}>
                        {m === "obrigatorio" ? "Obrigatório" : m === "consulta" ? "Consulta" : "—"}
                      </button>
                    </td>
                  );
                })}
              </tr>))}</tbody>
          </table>
        </div>
      </EstadoLista>
    </>
  );
}
