// Biblioteca por setor e tipo: "Minha biblioteca" mostra o que as funções da pessoa alcançam (a RLS decide).
// Gestores e diretoria cadastram documentos novos (o código SETOR-TIPO-NNN sai do banco).
"use client";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { BookOpen, Plus, Save, X } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtData } from "@/lib/formato";
import { SITUACOES, TIPOS, type Situacao, type Tipo } from "@/dominios/biblioteca/tipos";
import { BarraLista, BotaoAcao, Cabecalho, Chip, EstadoLista, Mensagem, Modal, contem } from "@/components/ui";
import { ehDiretoria, publica, useSessao } from "@/components/sessao";
import { useRouter } from "next/navigation";

interface Doc { id: string; codigo: string; titulo: string; tipo: Tipo; situacao: Situacao; versao_atual: number; revisao_em: string | null;
  setor_id: string; setor: { numero: number; nome: string } | null }
interface Setor { id: string; numero: number; sigla: string; nome: string }

export default function Biblioteca() {
  const s = useSessao();
  const [busca, setBusca] = useState("");
  const [setor, setSetor] = useState("");
  const [tipo, setTipo] = useState("");
  const [situacao, setSituacao] = useState("ativos");
  const [novo, setNovo] = useState(false);
  const { dados, erro, carregando } = useConsulta(useCallback(async () => {
    const db = supabase();
    const [docs, setores] = await Promise.all([
      db.from("documentos").select("id, codigo, titulo, tipo, situacao, versao_atual, revisao_em, setor_id, setor:setores(numero, nome)").order("codigo"),
      db.from("setores").select("id, numero, sigla, nome").eq("ativo", true).order("numero"),
    ]);
    return { docs: exigir(docs) as unknown as Doc[], setores: exigir(setores) as Setor[] };
  }, []));
  const linhas = useMemo(() => (dados?.docs ?? []).filter((d) =>
    (!setor || d.setor_id === setor) && (!tipo || d.tipo === tipo)
    && (situacao === "todos" || (situacao === "ativos" ? d.situacao === "vigente" || d.situacao === "revisao" || (d.situacao === "rascunho" && publica(s)) : d.situacao === situacao))
    && (contem(d.titulo, busca) || contem(d.codigo, busca))), [dados, setor, tipo, situacao, busca, s]);
  const grupos = useMemo(() => {
    const g = new Map<string, Doc[]>();
    for (const d of linhas) { const k = d.setor ? `${String(d.setor.numero).padStart(2, "0")} ${d.setor.nome}` : "—"; g.set(k, [...(g.get(k) ?? []), d]); }
    return [...g.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [linhas]);
  const meusSetores = (dados?.setores ?? []).filter((x) => ehDiretoria(s) || x.id === s.setor_id);

  return (
    <>
      <Cabecalho icone={<BookOpen size={20} />} titulo="Biblioteca" sub={s.funcoes.length ? `Suas funções: ${s.funcoes.map((f) => f.nome).join(", ")}` : "Normas, procedimentos, políticas e leis"}
        acoes={publica(s) && meusSetores.length > 0 && <button className="btn-primario" onClick={() => setNovo(true)}><Plus size={16} />Novo documento</button>} />
      <BarraLista busca={busca} aoBuscar={setBusca} nome="biblioteca" titulo="Biblioteca" linhas={linhas}
        colunas={[{ titulo: "Código", valor: (d) => d.codigo, largura: 14 }, { titulo: "Título", valor: (d) => d.titulo, largura: 46 },
          { titulo: "Setor", valor: (d) => d.setor?.nome, largura: 16 }, { titulo: "Tipo", valor: (d) => TIPOS[d.tipo], largura: 18 },
          { titulo: "Versão", valor: (d) => d.versao_atual || "", largura: 8 }, { titulo: "Situação", valor: (d) => SITUACOES[d.situacao].nome, largura: 12 },
          { titulo: "Revisão", valor: (d) => fmtData(d.revisao_em), largura: 12 }]}
        filtros={<>
          <select className="entrada w-auto" value={setor} onChange={(e) => setSetor(e.target.value)} aria-label="Setor">
            <option value="">Todos os setores</option>{dados?.setores.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select>
          <select className="entrada w-auto" value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label="Tipo">
            <option value="">Todos os tipos</option>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select className="entrada w-auto" value={situacao} onChange={(e) => setSituacao(e.target.value)} aria-label="Situação">
            <option value="ativos">Em uso</option><option value="obsoleto">Obsoletos</option><option value="todos">Todos</option></select>
        </>} />
      <EstadoLista carregando={carregando} erro={erro} vazio={!linhas.length}
        vazioTexto={publica(s) ? "Nenhum documento ainda. Cadastre o primeiro e envie o PDF." : "Nenhum documento liberado para as suas funções ainda."}
        vazioAcao={publica(s) && meusSetores.length > 0 && <button className="btn" onClick={() => setNovo(true)}><Plus size={14} />Novo documento</button>}>
        <div className="space-y-4">
          {grupos.map(([g, docs]) => (
            <section key={g}>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-suave">{g}</h2>
              <div className="overflow-x-auto rounded-xl border border-borda bg-white">
                <table className="tabela">
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.id}>
                        <td className="w-32 font-mono text-xs">{d.codigo}</td>
                        <td><Link href={`/biblioteca/${d.id}`} className="font-medium text-marca hover:underline">{d.titulo}</Link>
                          <div className="text-xs text-suave">{TIPOS[d.tipo]}{d.versao_atual ? ` · versão ${d.versao_atual}` : ""}</div></td>
                        <td className="w-28"><Chip tom={SITUACOES[d.situacao].tom}>{SITUACOES[d.situacao].nome}</Chip></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </EstadoLista>
      {novo && <NovoDocumento setores={meusSetores} aoFechar={() => setNovo(false)} />}
    </>
  );
}

function NovoDocumento({ setores, aoFechar }: { setores: Setor[]; aoFechar: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ setor_id: setores[0]?.id ?? "", tipo: "POP", titulo: "", descricao: "", revisao_em: "", prazo_dias: "", consulta_aberta: false });
  const [erro, setErro] = useState<string | null>(null);
  const sigla = setores.find((x) => x.id === f.setor_id)?.sigla;
  return (
    <Modal titulo="Novo documento" aberto aoFechar={aoFechar} largura="2xl"
      rodape={<>
        <BotaoAcao form="form-doc" tipo="submit" icone={<Save size={16} />} desabilitado={f.titulo.trim().length < 3 || !f.setor_id}>Cadastrar</BotaoAcao>
        <button className="btn" onClick={aoFechar}><X size={14} />Voltar</button>
      </>}>
      <form id="form-doc" className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => {
        e.preventDefault();
        try { const id = await rpc<string>("documento_salvar", { p: f }); router.push(`/biblioteca/${id}?novo=1`); } catch (er) { setErro(traduzirErro(er)); }
      }}>
        <label className="campo"><span>Setor</span><select className="entrada" required value={f.setor_id} onChange={(e) => setF({ ...f, setor_id: e.target.value })}>
          {setores.map((x) => <option key={x.id} value={x.id}>{String(x.numero).padStart(2, "0")} {x.nome}</option>)}</select></label>
        <label className="campo"><span>Tipo</span><select className="entrada" required value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
          {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{k} · {v}</option>)}</select></label>
        <label className="campo sm:col-span-2"><span>Título</span><input className="entrada" required maxLength={150} value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></label>
        <label className="campo sm:col-span-2"><span>Descrição (opcional)</span><textarea className="entrada" rows={2} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} /></label>
        <label className="campo"><span>Próxima revisão</span><input type="date" className="entrada" value={f.revisao_em} onChange={(e) => setF({ ...f, revisao_em: e.target.value })} /></label>
        <label className="campo"><span>Prazo da leitura obrigatória (dias)</span><input className="entrada" inputMode="numeric" placeholder="padrão da empresa" value={f.prazo_dias} onChange={(e) => setF({ ...f, prazo_dias: e.target.value.replace(/\D/g, "").slice(0, 2) })} /></label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={f.consulta_aberta} onChange={(e) => setF({ ...f, consulta_aberta: e.target.checked })} />Consulta aberta (aparece para todo o setor e na biblioteca completa)</label>
        <p className="text-xs text-suave sm:col-span-2">O código será <b>{sigla}-{f.tipo}-NNN</b>, dado na hora. Setor e tipo não mudam depois.</p>
        {erro && <div className="sm:col-span-2"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      </form>
    </Modal>
  );
}
