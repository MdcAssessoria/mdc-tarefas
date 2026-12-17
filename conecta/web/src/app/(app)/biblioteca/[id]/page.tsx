// Documento da biblioteca: versões, leitura para consulta (visor sem download), envio de versão nova, matriz das
// funções e painel de leitura. Quem gere o setor (gestor do setor ou diretoria) faz as mudanças.
"use client";
import Link from "next/link";
import { use, useCallback, useState } from "react";
import { ArrowLeft, BookOpen, Eye, Grid3x3, RefreshCw, Upload } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtData, fmtDataHora } from "@/lib/formato";
import { textoTempo } from "@/dominios/leitura/tempo";
import { SITUACOES, TIPOS, type Situacao, type Tipo } from "@/dominios/biblioteca/tipos";
import { Cabecalho, Chip, JanelaMotivo, Mensagem } from "@/components/ui";
import { ehDiretoria, useSessao } from "@/components/sessao";
import { VisorPdf } from "@/components/VisorPdf";
import { PainelLeitura } from "@/components/PainelLeitura";
import { EnviarVersao } from "./EnviarVersao";

interface Versao { id: string; versao: number; arquivo: string; paginas: number; palavras: number; tempo_minimo: number; mudancas: string | null;
  publicada_em: string; nova_leitura: boolean; sharepoint_em: string | null; publicada_por: { nome: string } | null }
interface Doc { id: string; codigo: string; titulo: string; descricao: string | null; tipo: Tipo; situacao: Situacao; versao_atual: number;
  setor_id: string; revisao_em: string | null; consulta_aberta: boolean; setor: { nome: string } | null; responsavel: { nome: string } | null }

export default function Documento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const s = useSessao();
  const [enviar, setEnviar] = useState(false);
  const [situacao, setSituacao] = useState<Situacao | null>(null);
  const [lendo, setLendo] = useState<Uint8Array | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { dados, erro: e2, carregando, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const doc = exigir(await db.from("documentos").select("*, setor:setores(nome), responsavel:pessoas!documentos_responsavel_id_fkey(nome)").eq("id", id).single()) as unknown as Doc;
    const versoes = exigir(await db.from("documento_versoes").select("*, publicada_por:pessoas(nome)").eq("documento_id", id).order("versao", { ascending: false })) as unknown as Versao[];
    const leitura = exigir(await db.from("leituras").select("id").eq("documento_id", id).eq("pessoa_id", s.pessoa_id).eq("situacao", "pendente").maybeSingle()) as { id: string } | null;
    return { doc, versoes, leitura };
  }, [id, s.pessoa_id]));

  if (carregando) return <p className="text-sm text-suave">Carregando…</p>;
  if (e2 || !dados) return <Mensagem tipo="erro">{e2 ?? "Documento não encontrado."}</Mensagem>;
  const { doc, versoes, leitura } = dados;
  const gere = ehDiretoria(s) || (s.papel === "gestor" && s.setor_id === doc.setor_id);
  const atual = versoes.find((v) => v.versao === doc.versao_atual);

  async function abrir(v: Versao) {
    setErro(null);
    const { data, error } = await supabase().storage.from("documentos").download(v.arquivo);
    if (error || !data) return setErro("Não foi possível abrir o arquivo.");
    setLendo(new Uint8Array(await data.arrayBuffer()));
  }

  return (
    <>
      <Cabecalho icone={<BookOpen size={20} />} titulo={doc.titulo}
        sub={`${doc.codigo} · ${TIPOS[doc.tipo]} · ${doc.setor?.nome ?? ""}${doc.responsavel ? " · responsável " + doc.responsavel.nome : ""}`}
        acoes={<>
          <Link href="/biblioteca" className="btn"><ArrowLeft size={14} />Biblioteca</Link>
          {leitura && <Link href={`/ler/${leitura.id}`} className="btn-destaque"><BookOpen size={16} />Ler e confirmar</Link>}
          {!leitura && atual && <button className="btn-primario" onClick={() => abrir(atual)}><Eye size={16} />Ler</button>}
          {gere && doc.situacao !== "obsoleto" && <button className="btn" onClick={() => setEnviar(true)}><Upload size={14} />{atual ? "Nova versão" : "Enviar PDF"}</button>}
        </>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Chip tom={SITUACOES[doc.situacao].tom}>{SITUACOES[doc.situacao].nome}</Chip>
        {atual && <Chip tom="azul">Versão {atual.versao} · {atual.paginas} pág. · leitura mínima {textoTempo(atual.tempo_minimo)}</Chip>}
        {doc.revisao_em && <Chip tom={doc.revisao_em < new Date().toISOString().slice(0, 10) ? "vermelho" : "cinza"}>Revisão {fmtData(doc.revisao_em)}</Chip>}
        {gere && doc.situacao !== "rascunho" && (["vigente", "revisao", "obsoleto"] as Situacao[]).filter((x) => x !== doc.situacao).map((x) => (
          <button key={x} className="btn-acao" onClick={() => setSituacao(x)}><RefreshCw size={12} />Marcar {SITUACOES[x].nome.toLowerCase()}</button>
        ))}
      </div>
      {doc.descricao && <p className="mb-4 text-sm text-suave">{doc.descricao}</p>}
      {erro && <div className="mb-3"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      {!atual && <Mensagem tipo="aviso">{gere ? "Envie o PDF para publicar a primeira versão." : "Este documento ainda não tem versão publicada."}</Mensagem>}
      {lendo && <div className="mb-6"><p className="mb-2 text-xs text-suave">Consulta (não registra ciência).</p><VisorPdf bytes={lendo} /></div>}

      {versoes.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 font-semibold text-marca">Versões</h2>
          <div className="overflow-x-auto rounded-xl border border-borda bg-white">
            <table className="tabela">
              <thead><tr><th>Versão</th><th>Publicada</th><th>O que mudou</th><th>Leitura</th>{gere && <th>SharePoint</th>}<th /></tr></thead>
              <tbody>{versoes.map((v) => (
                <tr key={v.id}>
                  <td>v{v.versao}{v.versao === doc.versao_atual && <span className="ml-1"><Chip tom="verde">atual</Chip></span>}</td>
                  <td>{fmtDataHora(v.publicada_em)}<div className="text-xs text-suave">{v.publicada_por?.nome}</div></td>
                  <td className="max-w-xs">{v.mudancas ?? (v.versao === 1 ? "Primeira versão" : "")}</td>
                  <td>{v.paginas} pág. · {textoTempo(v.tempo_minimo)}{!v.nova_leitura && <div className="text-xs text-suave">sem nova leitura</div>}</td>
                  {gere && <td>{v.sharepoint_em ? <Chip tom="verde">copiado</Chip> : <Chip tom="cinza">na fila</Chip>}</td>}
                  <td><button className="btn-acao" onClick={() => abrir(v)}><Eye size={12} />Ver</button></td>
                </tr>))}</tbody>
            </table>
          </div>
        </section>
      )}
      {gere && <MatrizDoDocumento documento={doc.id} setor={doc.setor_id} />}
      {gere && atual && <div className="mt-6"><PainelLeitura documento={doc.id} titulo={`Leituras · ${doc.codigo}`} /></div>}

      {enviar && <EnviarVersao doc={doc} primeira={!atual} aoFechar={() => setEnviar(false)} aoPublicar={() => { setEnviar(false); recarregar(); }} />}
      <JanelaMotivo aberto={!!situacao} aoFechar={() => setSituacao(null)} titulo={`Marcar como ${situacao ? SITUACOES[situacao].nome.toLowerCase() : ""}`} rotulo="Confirmar"
        texto={situacao === "obsoleto" ? "O documento sai de uso e as leituras pendentes são dispensadas. As versões e ciências ficam guardadas." : "Informe o motivo da mudança."}
        aoConfirmar={async (m) => { try { await rpc("documento_situacao", { p_doc: doc.id, p_situacao: situacao, p_motivo: m }); recarregar(); return true; } catch (e) { setErro(traduzirErro(e)); return false; } }} />
    </>
  );
}

function MatrizDoDocumento({ documento, setor }: { documento: string; setor: string }) {
  const s = useSessao();
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const { dados, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const funcoes = exigir(await db.from("funcoes").select("id, nome, setor_id, setor:setores(nome)").eq("ativa", true).order("nome")) as unknown as { id: string; nome: string; setor_id: string | null; setor: { nome: string } | null }[];
    const marcas = exigir(await db.from("documento_funcoes").select("funcao_id, modo").eq("documento_id", documento)) as { funcao_id: string; modo: string }[];
    return { funcoes, marcas: new Map(marcas.map((m) => [m.funcao_id, m.modo])) };
  }, [documento]));
  const podeMarcar = (f: { setor_id: string | null }) => ehDiretoria(s) || f.setor_id === s.setor_id || (f.setor_id === null && setor === s.setor_id);
  return (
    <section>
      <h2 className="mb-1 flex items-center gap-2 font-semibold text-marca"><Grid3x3 size={18} />Para quais funções</h2>
      <p className="mb-2 text-sm text-suave"><b>Obrigatório</b> gera leitura com ciência para todos da função; <b>Consulta</b> só mostra na biblioteca.</p>
      {erro && <div className="mb-2"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      {aviso && <div className="mb-2"><Mensagem tipo="ok">{aviso}</Mensagem></div>}
      {!dados?.funcoes.length ? <Mensagem tipo="aviso">Nenhuma função cadastrada ainda (Administração › Funções e cargos).</Mensagem> : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {dados.funcoes.map((f) => (
            <label key={f.id} className="cartao flex items-center justify-between gap-2 p-3 text-sm">
              <span><b className="font-medium">{f.nome}</b><span className="block text-xs text-suave">{f.setor?.nome ?? "Todos os setores"}</span></span>
              <select className="entrada w-36" disabled={!podeMarcar(f)} value={dados.marcas.get(f.id) ?? ""}
                onChange={async (e) => {
                  setErro(null); setAviso(null);
                  try {
                    const n = await rpc<number>("matriz_definir", { p_doc: documento, p_funcao: f.id, p_modo: e.target.value || null });
                    if (n) setAviso(`${n} leitura(s) obrigatória(s) criada(s).`);
                    recarregar();
                  } catch (er) { setErro(traduzirErro(er)); }
                }}>
                <option value="">Não aparece</option><option value="consulta">Consulta</option><option value="obrigatorio">Obrigatório</option>
              </select>
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
