"use client";

import { useEffect, useState } from "react";
import { useOrg } from "@/dominios/organizacao/OrgProvider";
import { supabase } from "@/lib/supabase";
import { PRIORIDADES, STATUS, nomePrioridade, nomeStatus } from "@/dominios/tarefas/tipos";
import type { Prioridade, Status, Tarefa } from "@/dominios/tarefas/tipos";
import { traduzirErro } from "@/lib/erros";
import { abrirArquivo, enviarArquivo, fmtTamanho } from "@/lib/arquivos/armazenamento";
import type { Arquivo } from "@/lib/arquivos/armazenamento";
import { fmtData, fmtDataHora } from "@/lib/formato/datas";
import { nomeCliente } from "@/dominios/clientes/nome";
import { Icone } from "@/components/ui/Icone";
import { JanelaMotivo } from "@/components/ui/JanelaMotivo";
import { AvisoRascunho } from "@/components/ui/AvisoRascunho";
import { useRascunho } from "@/lib/rascunho";
import { SeletorClientes } from "@/dominios/tarefas/componentes/SeletorClientes";
import {
  LIMITE_LOTE,
  RESPONSAVEL_DA_CARTEIRA,
  jaTem as clientesQueJaTem,
  linhasDoLote,
  nomesCurtos,
  responsavelDoCliente,
  resumoLote,
} from "@/dominios/tarefas/lote";

interface Comentario {
  id: string;
  autor_id: string;
  texto: string;
  criado_em: string;
}
interface Historico {
  id: number;
  user_id: string | null;
  acao: string;
  detalhe: Record<string, unknown> | null;
  em: string;
}

type Form = {
  titulo: string;
  descricao: string;
  cliente_id: string;
  setor_id: string;
  responsavel_id: string;
  prazo: string;
  hora: string;
  competencia: string;
  prioridade: Prioridade;
  status: Status;
  visivel_cliente: "" | "sim" | "nao";
  pendencia_cliente: string;
};

export function TarefaEditor({
  tarefa,
  aoFechar,
  aoSalvar,
  aoConcluir,
}: {
  tarefa: Tarefa | null; // null = nova
  aoFechar: () => void;
  aoSalvar: (mensagem?: string) => void;
  /** tarefa de cliente que acabou de virar "concluída" (a tela oferece entregar os anexos ao cliente) */
  aoConcluir?: (t: Tarefa) => void;
}) {
  const { org, eu, setores, clientes, membros, nomeMembro, podeEditarCadastros, papel, pessoal } = useOrg();
  // como o formulário abriu (o rascunho automático compara com isto)
  const [inicial] = useState<Form>(() => ({
    titulo: tarefa?.titulo ?? "",
    descricao: tarefa?.descricao ?? "",
    cliente_id: tarefa?.cliente_id ?? "",
    setor_id: tarefa?.setor_id ?? eu.setor_id ?? "",
    responsavel_id: tarefa?.responsavel_id ?? (tarefa ? "" : eu.user_id),
    prazo: tarefa?.prazo ?? "",
    hora: tarefa?.hora?.slice(0, 5) ?? "",
    competencia: tarefa?.competencia?.slice(0, 7) ?? "",
    prioridade: tarefa?.prioridade ?? "media",
    status: tarefa?.status ?? "a_fazer",
    visivel_cliente: tarefa?.visivel_cliente === true ? "sim" : tarefa?.visivel_cliente === false ? "nao" : "",
    pendencia_cliente: tarefa?.pendencia_cliente ?? "",
  }));
  const [f, setF] = useState<Form>(inicial);
  // rascunho automático: se a página recarregar (sistema atualizado, internet caiu), o que foi digitado volta
  const rascunho = useRascunho(`tarefa:${org.id}:${tarefa?.id ?? "nova"}`, eu.user_id, f, inicial, setF);
  const [arquivos, setArquivos] = useState<Arquivo[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [retirando, setRetirando] = useState<Arquivo | null>(null);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [historico, setHistorico] = useState<Historico[]>([]);
  const [novoComentario, setNovoComentario] = useState("");
  // Nova tarefa para vários clientes de uma vez (18/11/2026): uma tarefa igual para cada cliente marcado
  const [lote, setLote] = useState(false);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [carteira, setCarteira] = useState<{ cliente_id: string; setor_id: string; user_id: string }[]>([]);
  const [existentes, setExistentes] = useState<{ cliente_id: string | null; titulo: string; competencia: string | null }[]>([]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const competenciaISO = f.competencia ? f.competencia + "-01" : null;

  // responsáveis da carteira (cliente × setor), para "o responsável de cada cliente"
  useEffect(() => {
    if (!lote || carteira.length) return;
    supabase()
      .from("cliente_responsaveis")
      .select("cliente_id,setor_id,user_id")
      .eq("org_id", org.id)
      .then(({ data }) => setCarteira((data as typeof carteira) ?? []));
  }, [lote, org.id, carteira.length]);

  // quem já tem a mesma tarefa (título e competência) fica marcado "já tem" e é pulado na gravação
  useEffect(() => {
    if (!lote || !f.titulo.trim()) {
      setExistentes([]);
      return;
    }
    const t = setTimeout(() => {
      let q = supabase()
        .from("tarefas")
        .select("cliente_id,titulo,competencia")
        .eq("org_id", org.id)
        .neq("status", "cancelada")
        .not("cliente_id", "is", null)
        .ilike(
          "titulo",
          f.titulo.trim().replace(/[%_\\]/g, (x) => "\\" + x),
        );
      q = competenciaISO ? q.eq("competencia", competenciaISO) : q.is("competencia", null);
      q.limit(1000).then(({ data }) => setExistentes((data as typeof existentes) ?? []));
    }, 400);
    return () => clearTimeout(t);
  }, [lote, f.titulo, competenciaISO, org.id]);

  const repetidos = lote ? clientesQueJaTem(existentes, f.titulo, competenciaISO) : new Set<string>();
  const aCriar = [...marcados].filter((id) => !repetidos.has(id));
  const semResponsavel =
    lote && f.responsavel_id === RESPONSAVEL_DA_CARTEIRA
      ? aCriar.filter((id) => !responsavelDoCliente(id, f.responsavel_id, f.setor_id, carteira))
      : [];

  useEffect(() => {
    if (!tarefa) return;
    const sb = supabase();
    sb.from("comentarios")
      .select("id,autor_id,texto,criado_em")
      .eq("tarefa_id", tarefa.id)
      .order("criado_em")
      .then(({ data }) => setComentarios((data as Comentario[]) ?? []));
    sb.from("historico")
      .select("id,user_id,acao,detalhe,em")
      .eq("tarefa_id", tarefa.id)
      .order("em", { ascending: false })
      .limit(30)
      .then(({ data }) => setHistorico((data as Historico[]) ?? []));
    sb.from("hub_arquivos")
      .select("*")
      .eq("ref_id", tarefa.id)
      .is("retirado_em", null)
      .order("enviado_em")
      .then(({ data }) => setArquivos((data as Arquivo[]) ?? []));
  }, [tarefa]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aoFechar]);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    if (lote) return salvarLote();
    const dados = {
      titulo: f.titulo.trim(),
      descricao: f.descricao.trim() || null,
      cliente_id: f.cliente_id || null,
      setor_id: f.setor_id || null,
      responsavel_id: f.responsavel_id || null,
      prazo: f.prazo || null,
      hora: f.prazo && f.hora ? f.hora : null,
      competencia: f.competencia ? f.competencia + "-01" : null,
      prioridade: f.prioridade,
      status: f.status,
      visivel_cliente: f.visivel_cliente === "" ? null : f.visivel_cliente === "sim",
      pendencia_cliente: f.pendencia_cliente.trim() || null,
    };
    const sb = supabase();
    const r = tarefa
      ? await sb.from("tarefas").update(dados).eq("id", tarefa.id).select("id")
      : await sb
          .from("tarefas")
          .insert({ ...dados, org_id: org.id })
          .select("id");
    setSalvando(false);
    if (r.error) return setErro(traduzirErro(r.error));
    if (!r.data?.length) return setErro("Você não tem permissão para alterar esta tarefa.");
    rascunho.limpar();
    aoSalvar();
    if (tarefa && tarefa.status !== "concluida" && dados.status === "concluida" && dados.cliente_id)
      aoConcluir?.({ ...tarefa, ...dados } as Tarefa);
    aoFechar();
  }

  // uma tarefa por cliente marcado, numa única gravação (entram todas ou nenhuma)
  async function salvarLote() {
    if (!marcados.size) {
      setSalvando(false);
      return setErro("Marque pelo menos um cliente.");
    }
    if (!aCriar.length) {
      setSalvando(false);
      return setErro("Todos os clientes marcados já têm esta tarefa nesta competência.");
    }
    if (aCriar.length > LIMITE_LOTE) {
      setSalvando(false);
      return setErro(`Escolha no máximo ${LIMITE_LOTE} clientes por vez.`);
    }
    if (f.responsavel_id === RESPONSAVEL_DA_CARTEIRA && !f.setor_id) {
      setSalvando(false);
      return setErro("Escolha o setor para usar o responsável da carteira de cada cliente.");
    }
    const base = {
      org_id: org.id,
      titulo: f.titulo.trim(),
      descricao: f.descricao.trim() || null,
      setor_id: f.setor_id || null,
      prazo: f.prazo || null,
      hora: f.prazo && f.hora ? f.hora : null,
      competencia: competenciaISO,
      prioridade: f.prioridade,
      status: f.status,
      visivel_cliente: f.visivel_cliente === "" ? null : f.visivel_cliente === "sim",
      pendencia_cliente: f.pendencia_cliente.trim() || null,
    };
    const linhas = linhasDoLote(base, aCriar, (id) => responsavelDoCliente(id, f.responsavel_id, f.setor_id, carteira));
    const r = await supabase().from("tarefas").insert(linhas).select("id");
    setSalvando(false);
    if (r.error) return setErro(traduzirErro(r.error));
    if ((r.data?.length ?? 0) !== linhas.length) return setErro("Você não tem permissão para criar estas tarefas.");
    rascunho.limpar();
    aoSalvar(resumoLote(linhas.length, marcados.size - aCriar.length));
    aoFechar();
  }

  // nada se apaga: a tarefa é cancelada com motivo (fica no histórico)
  async function cancelarTarefa(motivo: string) {
    if (!tarefa) return;
    const { error } = await supabase().rpc("tarefa_cancelar", { p_tarefa: tarefa.id, p_motivo: motivo });
    if (error) throw error;
    aoSalvar();
    aoFechar();
  }

  async function comentar(e: React.FormEvent) {
    e.preventDefault();
    if (!tarefa || !novoComentario.trim()) return;
    const { data, error } = await supabase()
      .from("comentarios")
      .insert({ org_id: org.id, tarefa_id: tarefa.id, texto: novoComentario.trim() })
      .select("id,autor_id,texto,criado_em")
      .single();
    if (error) return setErro(traduzirErro(error));
    setComentarios((c) => [...c, data as Comentario]);
    setNovoComentario("");
  }

  const pessoas = membros.filter((m) => m.ativo && m.papel !== "tv");

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30" onClick={aoFechar}>
      <aside
        className={`h-full w-full ${lote ? "max-w-4xl" : "max-w-xl"} overflow-y-auto bg-[var(--fundo)] shadow-xl`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={tarefa ? "Editar tarefa" : "Nova tarefa"}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--borda)] bg-[var(--superficie)] px-5 py-3">
          <h2 className="font-semibold text-[var(--marca)]">{tarefa ? "Editar tarefa" : "Nova tarefa"}</h2>
          <button className="btn" onClick={aoFechar} aria-label="Fechar">
            <Icone nome="fechar" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={salvar} className="space-y-4 p-5">
          <AvisoRascunho pendente={rascunho.pendente} aoRecuperar={rascunho.recuperar} aoDescartar={rascunho.descartar} />
          <label className="campo">
            <span>Título</span>
            <input required maxLength={200} value={f.titulo} onChange={(e) => set("titulo", e.target.value)} autoFocus />
          </label>
          <label className="campo">
            <span>Descrição</span>
            <textarea rows={3} value={f.descricao} onChange={(e) => set("descricao", e.target.value)} />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* MDC · Pessoal (075): família não tem clientes nem setores */}
            {!pessoal && (
              <>
                {!tarefa && (
                  <div className="sm:col-span-2" role="radiogroup" aria-label="Para quem é a tarefa">
                    <div className="inline-flex rounded-lg border border-[var(--borda)] p-1">
                      {(
                        [
                          [false, "Um cliente"],
                          [true, "Vários clientes"],
                        ] as const
                      ).map(([v, nome]) => (
                        <button
                          key={nome}
                          type="button"
                          role="radio"
                          aria-checked={lote === v}
                          onClick={() => {
                            setLote(v);
                            if (v && (!f.responsavel_id || f.responsavel_id === eu.user_id)) set("responsavel_id", RESPONSAVEL_DA_CARTEIRA);
                            if (!v && f.responsavel_id === RESPONSAVEL_DA_CARTEIRA) set("responsavel_id", eu.user_id);
                          }}
                          className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-sm ${lote === v ? "bg-[var(--marca)] text-white" : "text-[var(--texto-suave)]"}`}
                        >
                          <Icone nome={v ? "pessoas" : "documento"} className="h-4 w-4" />
                          {nome}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {lote ? (
                  <div className="sm:col-span-2">
                    <SeletorClientes clientes={clientes} marcados={marcados} aoMudar={setMarcados} jaTem={repetidos} />
                  </div>
                ) : (
                  <label className="campo sm:col-span-2">
                    <span>Cliente</span>
                    <select value={f.cliente_id} onChange={(e) => set("cliente_id", e.target.value)}>
                      <option value="">— Interna / sem cliente —</option>
                      {clientes
                        .filter((c) => c.ativo || c.id === f.cliente_id)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {nomeCliente(c)}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                <label className="campo">
                  <span>Setor</span>
                  <select value={f.setor_id} onChange={(e) => set("setor_id", e.target.value)}>
                    <option value="">—</option>
                    {setores
                      .filter((s) => s.ativo || s.id === f.setor_id)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nome}
                        </option>
                      ))}
                  </select>
                </label>
              </>
            )}
            <label className="campo">
              <span>Responsável</span>
              <select value={f.responsavel_id} onChange={(e) => set("responsavel_id", e.target.value)}>
                <option value="">— Sem responsável —</option>
                {lote && <option value={RESPONSAVEL_DA_CARTEIRA}>O responsável de cada cliente neste setor</option>}
                {pessoas.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Prazo</span>
              <input type="date" value={f.prazo} onChange={(e) => set("prazo", e.target.value)} />
            </label>
            {/* Horário (089): reunião ou tarefa agendada; o responsável recebe aviso 10 min antes e na hora */}
            <label className="campo">
              <span>Horário (opcional)</span>
              <input
                type="time"
                value={f.prazo ? f.hora : ""}
                disabled={!f.prazo}
                onChange={(e) => set("hora", e.target.value)}
                aria-describedby="dica-horario"
              />
              <small id="dica-horario" className="text-xs text-[var(--texto-suave)]">
                {!f.prazo
                  ? "Escolha o prazo para marcar um horário."
                  : f.hora
                    ? "Aviso 10 min antes e na hora, para o responsável."
                    : "Para reunião ou compromisso: avisa 10 min antes e na hora."}
              </small>
            </label>
            <label className="campo">
              <span>Competência</span>
              <input type="month" value={f.competencia} onChange={(e) => set("competencia", e.target.value)} />
            </label>
            <label className="campo">
              <span>Prioridade</span>
              <select value={f.prioridade} onChange={(e) => set("prioridade", e.target.value as Prioridade)}>
                {PRIORIDADES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Situação</span>
              <select value={f.status} onChange={(e) => set("status", e.target.value as Status)}>
                {/* cancelar só pelo botão "Cancelar tarefa", que pede o motivo (tarefa_cancelar) */}
                {STATUS.filter((s) => s.id !== "cancelada" || tarefa?.status === "cancelada").map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {semResponsavel.length > 0 && (
            <p className="text-sm text-[var(--alerta)]">
              {f.setor_id
                ? `Sem responsável cadastrado neste setor (a tarefa nasce sem responsável): ${nomesCurtos(clientes, semResponsavel)}.`
                : "Escolha o setor: o responsável de cada cliente vem do cadastro do cliente naquele setor."}
            </p>
          )}
          {(f.cliente_id || (lote && marcados.size > 0)) && (
            <fieldset className="space-y-3 rounded-lg border border-[var(--borda)] p-3">
              <legend className="px-1 text-xs text-[var(--texto-suave)]">Portal do Cliente</legend>
              <label className="campo">
                <span>Aparece para o cliente?</span>
                <select value={f.visivel_cliente} onChange={(e) => set("visivel_cliente", e.target.value as Form["visivel_cliente"])}>
                  <option value="">Conforme o modelo recorrente (avulsa: não)</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não, só interna</option>
                </select>
              </label>
              <label className="campo">
                <span>O que o cliente precisa enviar (com status “Aguardando”, vira “Aguardando você” no portal)</span>
                <input
                  value={f.pendencia_cliente}
                  onChange={(e) => set("pendencia_cliente", e.target.value)}
                  placeholder="Ex.: extratos bancários de outubro"
                />
              </label>
            </fieldset>
          )}
          {erro && <p className="text-sm text-[var(--perigo)]">{erro}</p>}
          <div className="flex items-center gap-2">
            <button className="btn-primario" disabled={salvando}>
              <Icone nome="check" className="h-4 w-4" />
              {salvando ? "Salvando…" : lote ? `Criar para ${aCriar.length} ${aCriar.length === 1 ? "cliente" : "clientes"}` : "Salvar"}
            </button>
            <button type="button" className="btn" onClick={aoFechar}>
              <Icone nome="voltar" className="h-4 w-4" />
              Voltar
            </button>
            {tarefa && podeEditarCadastros && tarefa.status !== "cancelada" && (
              <button type="button" className="btn ml-auto text-[var(--perigo)]" onClick={() => setCancelando(true)}>
                <Icone nome="cancelar" className="h-4 w-4" />
                Cancelar tarefa
              </button>
            )}
          </div>
          {tarefa && (
            <p className="text-xs text-[var(--texto-suave)]">
              Criada em {fmtDataHora(tarefa.criado_em)}
              {tarefa.criado_por ? ` por ${nomeMembro(tarefa.criado_por)}` : " automaticamente (recorrência)"}
              {tarefa.concluida_em && ` · concluída em ${fmtDataHora(tarefa.concluida_em)}`}
            </p>
          )}
        </form>

        {tarefa && (
          <section className="space-y-2 border-t border-[var(--borda)] p-5">
            <h3 className="text-sm font-semibold text-[var(--marca)]">Anexos e entregáveis</h3>
            {arquivos.length === 0 && <p className="text-sm text-[var(--texto-suave)]">Nenhum anexo.</p>}
            <ul className="space-y-1 text-sm">
              {arquivos.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2">
                  <button
                    className="truncate text-left hover:underline"
                    onClick={() => abrirArquivo(a.caminho, a.nome).catch((e) => setErro(traduzirErro(e)))}
                  >
                    {a.nome}{" "}
                    <span className="text-xs text-[var(--texto-suave)]">
                      {fmtTamanho(a.tamanho)}
                      {a.app === "portal" ? " · enviado pelo cliente" : ""}
                    </span>
                  </button>
                  {a.app !== "portal" && tarefa.cliente_id && (
                    <label className="flex shrink-0 items-center gap-1 text-xs text-[var(--texto-suave)]">
                      <input
                        type="checkbox"
                        checked={a.visivel_cliente}
                        onChange={async () => {
                          const { error } = await supabase()
                            .from("hub_arquivos")
                            .update({ visivel_cliente: !a.visivel_cliente })
                            .eq("id", a.id);
                          if (error) return setErro(traduzirErro(error));
                          setArquivos((l) => l.map((x) => (x.id === a.id ? { ...x, visivel_cliente: !x.visivel_cliente } : x)));
                        }}
                      />
                      no portal
                    </label>
                  )}
                  {papel === "admin" && (
                    <button
                      className="shrink-0 text-xs text-[var(--texto-suave)] hover:text-red-700 hover:underline"
                      onClick={() => setRetirando(a)}
                      aria-label={`Retirar o anexo ${a.nome}`}
                    >
                      Retirar
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <label className="btn inline-flex cursor-pointer items-center gap-2">
              <Icone nome="enviar" className="h-4 w-4" />
              Anexar (guia, recibo, holerite…)
              <input
                type="file"
                multiple
                className="hidden"
                onChange={async (e) => {
                  try {
                    for (const arq of Array.from(e.target.files ?? [])) {
                      const a = await enviarArquivo(arq, {
                        org: org.id,
                        app: "tarefas",
                        ref: tarefa.id,
                        cliente: tarefa.cliente_id,
                        visivelCliente: !!tarefa.cliente_id,
                      });
                      setArquivos((l) => [...l, a]);
                    }
                  } catch (er) {
                    setErro(traduzirErro(er));
                  }
                }}
              />
            </label>
            {tarefa.cliente_id && (
              <p className="text-xs text-[var(--texto-suave)]">
                Anexos de tarefas de cliente ficam disponíveis no portal (desmarque “no portal” para manter interno).
              </p>
            )}
          </section>
        )}

        {tarefa && (
          <section className="space-y-3 border-t border-[var(--borda)] p-5">
            <h3 className="text-sm font-semibold text-[var(--marca)]">Comentários</h3>
            {comentarios.length === 0 && <p className="text-sm text-[var(--texto-suave)]">Nenhum comentário.</p>}
            <ul className="space-y-2">
              {comentarios.map((c) => (
                <li key={c.id} className="cartao p-3 text-sm">
                  <div className="mb-1 text-xs text-[var(--texto-suave)]">
                    {nomeMembro(c.autor_id)} · {fmtDataHora(c.criado_em)}
                  </div>
                  <p className="whitespace-pre-wrap">{c.texto}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={comentar} className="flex gap-2">
              <input
                className="entrada flex-1"
                placeholder="Escreva um comentário…"
                value={novoComentario}
                onChange={(e) => setNovoComentario(e.target.value)}
              />
              <button className="btn">Enviar</button>
            </form>

            <h3 className="pt-3 text-sm font-semibold text-[var(--marca)]">Histórico</h3>
            <ul className="space-y-1 text-xs text-[var(--texto-suave)]">
              {historico.map((h) => (
                <li key={h.id}>
                  {fmtDataHora(h.em)} · {h.user_id ? nomeMembro(h.user_id) : "Sistema"} {descreverHistorico(h, nomeMembro)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
      {cancelando && tarefa && (
        <JanelaMotivo
          titulo="Cancelar tarefa"
          descricao={<>A tarefa “{tarefa.titulo}” fica guardada como cancelada, com o motivo no histórico.</>}
          botao="Cancelar tarefa"
          aoConfirmar={cancelarTarefa}
          aoFechar={() => setCancelando(false)}
        />
      )}
      {retirando && (
        <JanelaMotivo
          titulo="Retirar anexo"
          descricao={
            <>O anexo “{retirando.nome}” sai da tarefa e do Portal do cliente. Nada se apaga: o arquivo e o motivo ficam no histórico.</>
          }
          botao="Retirar anexo"
          aoConfirmar={async (motivo) => {
            const { error } = await supabase().rpc("hub_arquivo_retirar", { p_arquivo: retirando.id, p_motivo: motivo });
            if (error) throw error;
            setArquivos((l) => l.filter((x) => x.id !== retirando.id));
            setRetirando(null);
          }}
          aoFechar={() => setRetirando(null)}
        />
      )}
    </div>
  );
}

function descreverHistorico(h: Historico, nome: (id: string | null) => string): string {
  if (h.acao === "criada") return "criou a tarefa";
  const d = (h.detalhe ?? {}) as Record<string, [string | null, string | null]>;
  const partes: string[] = [];
  if (d.status) partes.push(`status: ${nomeStatus(d.status[0] as Status)} → ${nomeStatus(d.status[1] as Status)}`);
  if (d.responsavel) partes.push(`responsável: ${nome(d.responsavel[0])} → ${nome(d.responsavel[1])}`);
  if (d.prazo) partes.push(`prazo: ${fmtData(d.prazo[0])} → ${fmtData(d.prazo[1])}`);
  if (d.prioridade)
    partes.push(`prioridade: ${nomePrioridade(d.prioridade[0] as Prioridade)} → ${nomePrioridade(d.prioridade[1] as Prioridade)}`);
  return "alterou " + partes.join("; ");
}
