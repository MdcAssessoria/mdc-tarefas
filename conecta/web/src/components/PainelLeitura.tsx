// Painel de quem leu, quem falta e quem está atrasado (gestor vê o próprio setor; diretoria vê tudo), com Excel/PDF.
// Serve à tela Painel de leitura e ao detalhe do documento ou do comunicado.
"use client";
import { useCallback, useMemo, useState } from "react";
import { rpc, traduzirErro } from "@/lib/supabase";
import { useConsulta } from "@/lib/useConsulta";
import { fmtData, fmtDataHora } from "@/lib/formato";
import { textoTempo } from "@/dominios/leitura/tempo";
import { BarraLista, Chip, EstadoLista, JanelaMotivo, Mensagem, contem } from "./ui";
import { ehDiretoria, useSessao } from "./sessao";

export interface LinhaPainel { leitura_id: string; pessoa: string; setor: string | null; item: string; codigo: string | null; versao: number | null;
  prazo: string; situacao: string; lida_em: string | null; segundos_ativos: number | null; atrasada: boolean }

const rotulo = (l: LinhaPainel) => (l.situacao === "lida" ? "Lida" : l.situacao === "dispensada" ? "Dispensada" : l.atrasada ? "Atrasada" : "Pendente");

export function PainelLeitura({ documento, comunicado, titulo }: { documento?: string; comunicado?: string; titulo: string }) {
  const s = useSessao();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todas");
  const [dispensar, setDispensar] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { dados, erro: e2, carregando, recarregar } = useConsulta(useCallback(
    () => rpc<LinhaPainel[]>("painel_leituras", { p_documento: documento ?? null, p_comunicado: comunicado ?? null }), [documento, comunicado]));
  const linhas = useMemo(() => (dados ?? []).filter((l) =>
    (filtro === "todas" || rotulo(l).toLowerCase() === filtro) && (contem(l.pessoa, busca) || contem(l.item, busca) || contem(l.codigo, busca))), [dados, filtro, busca]);
  const conta = (r: string) => (dados ?? []).filter((l) => rotulo(l) === r).length;

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-2 font-semibold text-marca">{titulo}</h2>
        <Chip tom="verde">Lidas {conta("Lida")}</Chip><Chip tom="ambar">Pendentes {conta("Pendente")}</Chip>
        <Chip tom="vermelho">Atrasadas {conta("Atrasada")}</Chip>
      </div>
      <BarraLista busca={busca} aoBuscar={setBusca} nome="painel-leitura" titulo={titulo} linhas={linhas}
        filtros={<select className="entrada w-auto" value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Situação">
          <option value="todas">Todas</option><option value="pendente">Pendentes</option><option value="atrasada">Atrasadas</option>
          <option value="lida">Lidas</option><option value="dispensada">Dispensadas</option></select>}
        colunas={[{ titulo: "Pessoa", valor: (l) => l.pessoa, largura: 24 }, { titulo: "Setor", valor: (l) => l.setor, largura: 14 },
          { titulo: "Documento / comunicado", valor: (l) => `${l.codigo ?? ""} ${l.item}${l.versao ? ` (v${l.versao})` : ""}`, largura: 36 },
          { titulo: "Prazo", valor: (l) => fmtData(l.prazo), largura: 11 }, { titulo: "Situação", valor: rotulo, largura: 11 },
          { titulo: "Lida em", valor: (l) => fmtDataHora(l.lida_em), largura: 15 }, { titulo: "Tempo de leitura", valor: (l) => (l.segundos_ativos ? textoTempo(l.segundos_ativos) : ""), largura: 12 }]} />
      {erro && <div className="mb-2"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      <EstadoLista carregando={carregando} erro={e2} vazio={!linhas.length} vazioTexto="Nenhuma leitura para mostrar.">
        <div className="overflow-x-auto rounded-xl border border-borda bg-white">
          <table className="tabela">
            <thead><tr><th>Pessoa</th><th>Documento / comunicado</th><th>Prazo</th><th>Situação</th><th>Lida em</th><th /></tr></thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.leitura_id}>
                  <td><b className="font-medium">{l.pessoa}</b><div className="text-xs text-suave">{l.setor ?? "Sem setor"}</div></td>
                  <td>{l.item}<div className="text-xs text-suave">{l.codigo}{l.versao ? ` · v${l.versao}` : ""}</div></td>
                  <td>{fmtData(l.prazo)}</td>
                  <td><Chip tom={l.situacao === "lida" ? "verde" : l.situacao === "dispensada" ? "cinza" : l.atrasada ? "vermelho" : "ambar"}>{rotulo(l)}</Chip></td>
                  <td>{fmtDataHora(l.lida_em)}{l.segundos_ativos ? <div className="text-xs text-suave">{textoTempo(l.segundos_ativos)} de leitura</div> : null}</td>
                  <td>{ehDiretoria(s) && l.situacao === "pendente" && <button className="btn-acao" onClick={() => setDispensar(l.leitura_id)}>Dispensar</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </EstadoLista>
      <JanelaMotivo aberto={!!dispensar} aoFechar={() => setDispensar(null)} titulo="Dispensar leitura" rotulo="Dispensar"
        texto="A pessoa deixa de ter esta leitura pendente. O motivo fica no histórico."
        aoConfirmar={async (motivo) => { try { await rpc("leitura_dispensar", { p_leitura: dispensar, p_motivo: motivo }); recarregar(); return true; } catch (e) { setErro(traduzirErro(e)); return false; } }} />
    </section>
  );
}
