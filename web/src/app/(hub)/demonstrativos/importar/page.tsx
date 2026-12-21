// Demonstrativos › Importar: lê o balancete exportado do Domínio (um arquivo, com revisão dos grupos, ou vários de
// uma vez em lote) e grava como rascunho. A publicação para o cliente é feita depois, na tela do balancete.
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useOrg } from "@/dominios/organizacao/OrgProvider";
import { traduzirErro } from "@/lib/erros";
import { TIPOS_BALANCETE, ehArquivoBalancete, lerArquivoBalancete } from "@/dominios/demonstrativos/balancete/arquivo";
import { GRUPOS, classificar, nomeGrupo } from "@/dominios/demonstrativos/balancete/classificacao";
import type { Grupo } from "@/dominios/demonstrativos/balancete/tipos";
import type { Leitura } from "@/dominios/demonstrativos/balancete/leitura";
import { MesJaPublicado, analisar, carregarMapa, salvarBalancete } from "@/dominios/demonstrativos/repositorio";
import { caminho } from "@/lib/caminho";
import { brl } from "@/lib/formato/moeda";
import { fmtData } from "@/lib/formato/datas";
import { nomeCliente, opcoesDeClientes } from "@/dominios/clientes/nome";
import { SelectComBusca } from "@/components/ui/SelectComBusca";
import { identificarEmpresa } from "@/dominios/demonstrativos/importacaoLote";
import type { ItemLote } from "@/dominios/demonstrativos/importacaoLote";
import { ImportacaoLote, lerLote } from "./_componentes/ImportacaoLote";
import { CampoArquivo } from "@/components/ui/CampoArquivo";
import { Aviso } from "@/components/ui/Aviso";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Icone } from "@/components/ui/Icone";

export default function PaginaImportarBalancete() {
  return <Importar />;
}

function Importar() {
  const { org, clientes } = useOrg();
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [arquivo, setArquivo] = useState("");
  const [cliente, setCliente] = useState("");
  const [competencia, setCompetencia] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  // mês já publicado: id do balancete publicado, para oferecer Substituir ou Abrir
  const [publicadoId, setPublicadoId] = useState<string | null>(null);
  const [processando, setProcessando] = useState(false);
  const [mostrar, setMostrar] = useState<"todas" | "sem">("todas");
  const [lote, setLote] = useState<{ id: number; itens: ItemLote[] } | null>(null);

  const ativos = clientes.filter((c) => c.ativo || c.inativo_em);

  async function abrir(arq: File) {
    setErro(null);
    setLeitura(null);
    setProcessando(true);
    try {
      const l = await lerArquivoBalancete(arq);
      // empresa: pelo CNPJ do cabeçalho, senão pelo código do Domínio
      const c = identificarEmpresa(l.cabecalho, ativos);
      if (c) setCliente(c.id);
      if (l.cabecalho.fim) setCompetencia(l.cabecalho.fim.slice(0, 7));
      if (l.cabecalho.inicio && l.cabecalho.fim && l.cabecalho.inicio.slice(0, 7) !== l.cabecalho.fim.slice(0, 7))
        l.avisos.push(
          `O período do arquivo vai de ${fmtData(l.cabecalho.inicio)} a ${fmtData(l.cabecalho.fim)}. Débitos e créditos cobrem o período inteiro; a DRE "do mês" vai refletir esse período. Para o painel mensal, exporte o balancete de um mês só.`,
        );
      const mapa = c ? await carregarMapa(org.id, c.id) : [];
      classificar(l.linhas, mapa as { classificacao: string; grupo: Grupo }[]);
      setLeitura(l);
      setArquivo(arq.name);
    } catch (e) {
      setErro(traduzirErro(e));
    }
    setProcessando(false);
  }

  /** Um arquivo: revisão detalhada de sempre. Vários: lista do lote. */
  async function escolher(lista: FileList | File[] | null | undefined) {
    const arquivos = [...(lista ?? [])].filter((f) => ehArquivoBalancete(f.name));
    if (!arquivos.length) return setErro(lista?.length ? "Escolha o balancete do Domínio em PDF ou Excel (.pdf, .xls ou .xlsx)." : null);
    if (arquivos.length === 1) {
      setLote(null);
      return abrir(arquivos[0]);
    }
    setErro(null);
    setLeitura(null);
    setArquivo("");
    setProcessando(true);
    const itens = await lerLote(arquivos, ativos);
    setLote({ id: Date.now(), itens });
    setProcessando(false);
  }

  // ao trocar a empresa, reaplica as regras salvas dela
  async function trocarCliente(id: string) {
    setCliente(id);
    if (!leitura || !id) return;
    const mapa = await carregarMapa(org.id, id);
    // classificar() altera as linhas recebidas: trabalha numa cópia para não mexer no estado atual
    const linhas = leitura.linhas.map((l) => ({ ...l, grupo: null }));
    classificar(linhas, mapa as { classificacao: string; grupo: Grupo }[]);
    setLeitura({ ...leitura, linhas });
  }

  const analise = useMemo(
    () =>
      leitura
        ? analisar(leitura.linhas, competencia ? competencia + "-01" : null, null, leitura.cabecalho.inicio, leitura.cabecalho.fim)
        : null,
    [leitura, competencia],
  );

  async function gravar(substituirPublicado = false) {
    if (!leitura || !cliente || !competencia) return;
    setProcessando(true);
    setErro(null);
    setPublicadoId(null);
    try {
      const id = await salvarBalancete({
        org: org.id,
        cliente,
        competencia: competencia + "-01",
        arquivo,
        linhas: leitura.linhas,
        inicio: leitura.cabecalho.inicio,
        fim: leitura.cabecalho.fim,
        substituirPublicado,
      });
      window.location.href = caminho(`/demonstrativos/${id}`);
    } catch (e) {
      if (e instanceof MesJaPublicado) setPublicadoId(e.balanceteId);
      setErro(e instanceof MesJaPublicado ? e.message : traduzirErro(e));
      setProcessando(false);
    }
  }

  const cab = leitura?.cabecalho;
  const clienteEscolhido = clientes.find((c) => c.id === cliente);
  const analiticas = leitura?.linhas.filter((l) => l.analitica) ?? [];
  const lista = mostrar === "sem" ? analiticas.filter((l) => !l.grupo) : analiticas;

  return (
    <div className="space-y-5">
      <CabecalhoPagina
        titulo="Importar balancete do Domínio"
        descricao="Mande um ou vários arquivos de uma vez. Nada vai para o cliente antes de você revisar e publicar."
        acoes={
          <Link href="/demonstrativos/importacoes" className="btn">
            <Icone nome="lista" className="h-4 w-4" />
            Histórico de importações
          </Link>
        }
      />
      {!lote && !leitura && (
        <ol className="cartao grid gap-3 p-4 text-sm sm:grid-cols-3">
          {[
            ["1", "No Domínio", "Relatórios › Contabilidade › Balancete: escolha a empresa e o mês e gere em PDF (do jeito que costuma ser enviado) ou exporte em Excel. Com a coluna Classificação fica melhor."],
            ["2", "Aqui no HUB", "Arraste os arquivos abaixo. O HUB reconhece a empresa pelo CNPJ ou código e o mês pelo período."],
            ["3", "Revise e publique", "Confira os grupos das contas e as conferências. Só depois de publicar o cliente vê no Portal."],
          ].map(([n, t, d]) => (
            <li key={n} className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--marca)] text-xs font-semibold text-white">
                {n}
              </span>
              <span>
                <b className="block text-[var(--marca)]">{t}</b>
                <span className="text-neutral-600">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {!lote && (
        <CampoArquivo
          multiplo
          accept={TIPOS_BALANCETE}
          ocupado={processando}
          escolhido={arquivo || null}
          titulo="Arraste aqui os arquivos do balancete ou clique para escolher"
          dica="PDF do Domínio, Excel (.xls, .xlsx) ou CSV · um arquivo só ou vários de uma vez, de várias empresas e meses"
          aoEscolher={(a) => void escolher(a)}
        />
      )}

      {lote && <ImportacaoLote key={lote.id} inicial={lote.itens} aoRecomecar={() => setLote(null)} />}

      {processando && (
        <p role="status" className="flex items-center gap-2 text-sm text-neutral-600">
          <Icone nome="atualizar" className="h-4 w-4 animate-spin" />
          Lendo os arquivos…
        </p>
      )}
      {erro && (
        <Aviso tom="erro">
          {erro}
          {publicadoId && (
            <span className="mt-2 flex flex-wrap gap-2">
              <button className="btn-perigo" disabled={processando} onClick={() => gravar(true)}>
                <Icone nome="atualizar" className="h-4 w-4" />
                Substituir o publicado
              </button>
              <Link className="btn" href={`/demonstrativos/${publicadoId}`}>
                <Icone nome="expandir" className="h-4 w-4" />
                Abrir o balancete publicado
              </Link>
            </span>
          )}
        </Aviso>
      )}

      {!lote && leitura && analise && (
        <>
          <section className="cartao grid gap-4 p-4 md:grid-cols-3">
            <div>
              <div className="text-xs text-neutral-500">No arquivo</div>
              <div className="font-medium">{cab?.empresa ?? "—"}</div>
              <div className="text-xs text-neutral-500">
                {cab?.cnpj ?? "sem CNPJ"} {cab?.codigoEmpresa && `· código ${cab.codigoEmpresa}`}
              </div>
            </div>
            <label className="campo">
              <span>Empresa no Hub</span>
              <SelectComBusca
                valor={cliente}
                aoMudar={trocarCliente}
                destacarVazio
                placeholder="Digite o nome, código ou CNPJ…"
                opcoes={opcoesDeClientes(ativos)}
              />
            </label>
            <label className="campo">
              <span>Competência</span>
              <input type="month" value={competencia} onChange={(e) => setCompetencia(e.target.value)} />
            </label>
          </section>

          {leitura.avisos.map((a, i) => (
            <Aviso key={i} tom="atencao">
              {a}
            </Aviso>
          ))}

          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <section className="cartao overflow-x-auto">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--borda)] p-3">
                <span className="text-sm">
                  {analiticas.length} contas analíticas · {analiticas.filter((l) => !l.grupo).length} sem grupo
                </span>
                <select
                  className="entrada !min-h-8 !py-1 text-sm"
                  value={mostrar}
                  onChange={(e) => setMostrar(e.target.value as "todas" | "sem")}
                >
                  <option value="todas">Todas</option>
                  <option value="sem">Só sem grupo</option>
                </select>
              </div>
              <table className="tabela text-[13px]">
                <thead>
                  <tr>
                    <th>Classificação</th>
                    <th>Conta</th>
                    <th className="text-right">Saldo atual</th>
                    <th>Grupo gerencial</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.slice(0, 600).map((l) => (
                    <tr key={l.classificacao}>
                      <td className="text-neutral-500">{l.classificacao}</td>
                      <td>{l.descricao}</td>
                      <td className="whitespace-nowrap text-right tabular-nums">
                        {Math.abs(l.saldo_atual).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}{" "}
                        {l.saldo_atual > 0 ? "D" : l.saldo_atual < 0 ? "C" : ""}
                      </td>
                      <td>
                        <select
                          className="entrada !min-h-7 !py-0.5 text-xs"
                          value={l.grupo ?? ""}
                          onChange={(e) => {
                            const grupo = (e.target.value || null) as Grupo | null;
                            const linhas = leitura.linhas.map((x) => (x.classificacao === l.classificacao ? { ...x, grupo } : x));
                            setLeitura({ ...leitura, linhas });
                          }}
                        >
                          <option value="">—</option>
                          {GRUPOS.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.bloco} · {g.nome}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="p-3 text-xs text-neutral-500">
                O grupo foi sugerido pelo nome das contas. Ajustes feitos aqui valem para este arquivo; para guardar a regra para os
                próximos meses, ajuste o grupo na tela do balancete depois de gravar.
              </p>
            </section>

            <aside className="space-y-4">
              <section className="cartao p-4">
                <h2 className="mb-2 font-semibold">Conferências</h2>
                <ul className="space-y-1.5 text-sm">
                  {analise.conferencias.map((c) => (
                    <li key={c.nome} className="flex items-start gap-2">
                      <span className={c.ok ? "text-emerald-700" : "text-[var(--perigo)]"}>
                        <Icone nome={c.ok ? "check" : "fechar"} className="inline h-4 w-4" />
                      </span>
                      <span>
                        {c.nome}
                        {!c.ok && <span className="block text-xs text-neutral-500">{c.detalhe}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="cartao space-y-1 p-4 text-sm">
                <h2 className="mb-1 font-semibold">Prévia</h2>
                <div className="flex justify-between">
                  <span>Ativo total</span>
                  <b>{brl(analise.resumo.ativo_total, { centavos: false })}</b>
                </div>
                <div className="flex justify-between">
                  <span>Receita bruta do mês</span>
                  <b>{brl(analise.resumo.mes.receita_bruta, { centavos: false })}</b>
                </div>
                <div className="flex justify-between">
                  <span>Resultado do mês</span>
                  <b>{brl(analise.resumo.mes.lucro_liquido, { centavos: false })}</b>
                </div>
                <div className="flex justify-between">
                  <span>Resultado no ano</span>
                  <b>{brl(analise.resumo.ano.lucro_liquido, { centavos: false })}</b>
                </div>
                <div className="flex justify-between">
                  <span>Fragilidades</span>
                  <b>{analise.alertas.length}</b>
                </div>
              </section>
              <button className="btn-primario w-full" disabled={!cliente || !competencia || processando} onClick={() => gravar()}>
                <Icone nome="check" className="h-4 w-4" />
                {processando ? "Gravando…" : `Gravar rascunho${clienteEscolhido ? ` de ${nomeCliente(clienteEscolhido)}` : ""}`}
              </button>
              {!cliente && <p className="text-xs text-amber-800">Escolha a empresa para gravar.</p>}
              <p className="text-xs text-neutral-500">
                Grupos: {[...new Set(analiticas.map((l) => l.grupo))].filter(Boolean).length} usados. {nomeGrupo(null)} = conta que não
                entra nos demonstrativos até receber um grupo.
              </p>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
