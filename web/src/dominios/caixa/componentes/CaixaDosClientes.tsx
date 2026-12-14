// Atendimento › Caixa dos clientes (migração 139): a equipe escolhe o cliente, publica documentos na caixa dele por
// área e competência, vê quem do cliente já abriu e se o aviso (e-mail/WhatsApp) saiu, retira com motivo e ajusta o
// contato de aviso de cada pessoa do Portal. Publicar dispara o aviso sozinho (gatilho zz_caixa_avisar + Função
// portal-avisar). Regras puras em dominios/caixa/caixa.ts.
"use client";

import { useCallback, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { exigir } from "@/lib/exigir";
import { traduzirErro } from "@/lib/erros";
import { useConsulta } from "@/lib/useConsulta";
import { hojeISO } from "@/lib/datas";
import { abrirArquivo, fmtTamanho } from "@/lib/arquivos/armazenamento";
import { nomeArquivo } from "@/lib/arquivos/exportarLista";
import { fmtData } from "@/lib/formato/datas";
import { plural } from "@/lib/formato/numero";
import { useOrg } from "@/dominios/organizacao/OrgProvider";
import { nomeCliente, opcoesDeClientes } from "@/dominios/clientes/nome";
import { SelectComBusca } from "@/components/ui/SelectComBusca";
import { useAviso } from "@/components/ui/Aviso";
import { BotoesExportar } from "@/components/ui/BotoesExportar";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { CampoArquivo } from "@/components/ui/CampoArquivo";
import { CartaoFiltros } from "@/components/ui/CartaoFiltros";
import type { FiltroAtivo } from "@/components/ui/CartaoFiltros";
import { Chip } from "@/components/ui/Chip";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Icone } from "@/components/ui/Icone";
import { JanelaMotivo } from "@/components/ui/JanelaMotivo";
import { Modal } from "@/components/ui/Modal";
import { QuadroTabela } from "@/components/ui/QuadroTabela";
import { AREAS_CAIXA, competenciaBR, competenciaDoMes, mesAnterior, nomeArea } from "../caixa";
import type { AreaCaixa } from "../caixa";
import { publicarNaCaixa } from "../publicar";
import { PublicarEmLote } from "./PublicarEmLote";

interface Doc {
  id: string;
  nome: string;
  caminho: string;
  tamanho: number | null;
  app: string;
  caixa_area: string | null;
  competencia: string | null;
  publicado_em: string | null;
  enviado_em: string;
  sharepoint_url: string | null;
  sharepoint_erro: string | null;
  sharepoint_tentativas: number;
}
interface Pessoa {
  user_id: string;
  nome: string | null;
  email: string;
  celular: string | null;
  avisar_email: boolean;
  avisar_whatsapp: boolean;
  ativo: boolean;
}
interface Visto {
  arquivo_id: string;
  user_id: string;
  visto_em: string;
}
interface AvisoFila {
  arquivo_id: string;
  user_id: string;
  email_em: string | null;
  whatsapp_em: string | null;
  processado_em: string | null;
  erro: string | null;
}

export function CaixaDosClientes() {
  const { org, clientes, pode, papel } = useOrg();
  const { aviso, mostrar } = useAviso();
  const [cliente, setCliente] = useState("");
  const [area, setArea] = useState<"" | AreaCaixa>("");
  const [busca, setBusca] = useState("");
  const [publicando, setPublicando] = useState(false);
  const [lote, setLote] = useState(false);
  const [retirando, setRetirando] = useState<Doc | null>(null);
  const [contato, setContato] = useState<Pessoa | null>(null);
  const hoje = hojeISO();
  const podePublicar = pode("atendimento", "operar") || pode("tarefas", "operar");
  const ativos = useMemo(() => clientes.filter((c) => c.ativo), [clientes]);
  const cli = ativos.find((c) => c.id === cliente);

  const consulta = useConsulta(
    useCallback(async () => {
      if (!cliente) return null;
      const sb = supabase();
      const [d, p, v, a] = await Promise.all([
        sb
          .from("hub_arquivos")
          .select(
            "id,nome,caminho,tamanho,app,caixa_area,competencia,publicado_em,enviado_em,sharepoint_url,sharepoint_erro,sharepoint_tentativas",
          )
          .eq("cliente_id", cliente)
          .eq("visivel_cliente", true)
          .is("retirado_em", null)
          .not("publicado_em", "is", null)
          .order("publicado_em", { ascending: false })
          .limit(1000),
        sb
          .from("portal_usuarios")
          .select("user_id,nome,email,celular,avisar_email,avisar_whatsapp,ativo")
          .eq("cliente_id", cliente)
          .order("nome"),
        sb.from("portal_arquivo_vistos").select("arquivo_id,user_id,visto_em").eq("cliente_id", cliente).limit(5000),
        sb.from("portal_avisos").select("arquivo_id,user_id,email_em,whatsapp_em,processado_em,erro").eq("cliente_id", cliente).limit(5000),
      ]);
      return {
        docs: (exigir(d) as Doc[]) ?? [],
        pessoas: (exigir(p) as Pessoa[]) ?? [],
        vistos: (exigir(v) as Visto[]) ?? [],
        avisos: (exigir(a) as AvisoFila[]) ?? [],
      };
    }, [cliente]),
  );
  const dados = consulta.dados;
  const pessoasAtivas = useMemo(() => (dados?.pessoas ?? []).filter((p) => p.ativo), [dados]);
  const nomePessoa = useCallback(
    (id: string) => {
      const p = dados?.pessoas.find((x) => x.user_id === id);
      return p?.nome || p?.email || "Pessoa do cliente";
    },
    [dados],
  );
  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (dados?.docs ?? []).filter((d) => (!area || (d.caixa_area ?? "outros") === area) && (!q || d.nome.toLowerCase().includes(q)));
  }, [dados, area, busca]);
  const vistosDe = (id: string) => (dados?.vistos ?? []).filter((v) => v.arquivo_id === id);
  function situacaoAviso(id: string) {
    const l = (dados?.avisos ?? []).filter((a) => a.arquivo_id === id);
    if (!l.length) return { tom: "neutro" as const, texto: "Sem aviso" };
    if (l.some((a) => a.email_em || a.whatsapp_em)) return { tom: "verde" as const, texto: "Aviso enviado" };
    if (l.some((a) => !a.processado_em)) return { tom: "azul" as const, texto: "Aviso na fila" };
    return { tom: "ambar" as const, texto: "Aviso não saiu" };
  }

  async function reenviarCopia(d: Doc) {
    const { error } = await supabase().rpc("caixa_sharepoint_reenviar", { p_arquivo: d.id });
    if (error) return mostrar(traduzirErro(error), "erro");
    mostrar("A cópia no SharePoint será feita de novo em até 10 minutos.");
    consulta.recarregar();
  }

  const filtros: FiltroAtivo[] = [
    ...(area ? [{ id: "a", rotulo: nomeArea(area), aoTirar: () => setArea("") }] : []),
    ...(busca.trim() ? [{ id: "b", rotulo: `Busca: “${busca.trim()}”`, aoTirar: () => setBusca("") }] : []),
  ];
  const limpar = () => {
    setArea("");
    setBusca("");
  };

  return (
    <div className="space-y-4">
      <CabecalhoPagina
        titulo="Caixa dos clientes"
        descricao="Documentos que a MDC deixa para cada cliente no Portal, por área e competência. Ao publicar, todas as pessoas do cliente recebem aviso no Portal, por e-mail e por WhatsApp."
        acoes={
          <>
            {podePublicar && (
              <button className="btn" onClick={() => setLote(true)} title="Vários arquivos, cada um com o CNPJ do cliente no nome">
                <Icone nome="planilha" className="h-4 w-4" />
                Enviar em lote pelo CNPJ
              </button>
            )}
            {cli && (
              <>
                <BotoesExportar
                  vazio={!lista.length}
                  avisar={mostrar}
                  montar={() => ({
                    titulo: "Caixa do cliente",
                    subtitulo: `${nomeCliente(cli)} · ${plural(lista.length, "documento")}`,
                    arquivo: nomeArquivo("Caixa", nomeCliente(cli), hoje),
                    paisagem: true,
                    linhas: lista,
                    colunas: [
                      { titulo: "Documento", valor: (d: Doc) => d.nome, peso: 3, largura: 45 },
                      { titulo: "Área", valor: (d: Doc) => nomeArea(d.caixa_area), peso: 1.2, largura: 18 },
                      { titulo: "Competência", valor: (d: Doc) => competenciaBR(d.competencia), peso: 1, largura: 12 },
                      {
                        titulo: "Publicado",
                        valor: (d: Doc) => fmtData((d.publicado_em ?? d.enviado_em).slice(0, 10)),
                        peso: 1,
                        largura: 12,
                      },
                      {
                        titulo: "Visto por",
                        valor: (d: Doc) =>
                          vistosDe(d.id)
                            .map((v) => nomePessoa(v.user_id))
                            .join(", ") || "Ninguém ainda",
                        peso: 2,
                        largura: 30,
                      },
                    ],
                  })}
                />
                {podePublicar && (
                  <button className="btn-primario" onClick={() => setPublicando(true)}>
                    <Icone nome="importar" className="h-4 w-4" />
                    Publicar documentos
                  </button>
                )}
              </>
            )}
          </>
        }
      />
      {aviso}
      <div className="cartao p-4">
        <label className="campo campo-largo">
          <span>Cliente</span>
          <SelectComBusca
            valor={cliente}
            aoMudar={setCliente}
            placeholder="Digite o nome, código ou CNPJ…"
            opcoes={opcoesDeClientes(ativos)}
          />
        </label>
      </div>

      {!cliente ? (
        <EstadoVazio icone="caixa" titulo="Escolha um cliente">
          Escolha o cliente acima para ver a caixa dele: os documentos publicados, quem já abriu e as pessoas que recebem os avisos.
        </EstadoVazio>
      ) : consulta.erro ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {consulta.erro}
        </p>
      ) : !dados ? (
        <Esqueleto indicadores={0} linhas={5} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-4">
            {dados.docs.length > 0 && (
              <CartaoFiltros ativos={filtros} aoLimpar={limpar}>
                <label className="campo">
                  <span>Área</span>
                  <select value={area} onChange={(e) => setArea(e.target.value as typeof area)}>
                    <option value="">Todas</option>
                    {AREAS_CAIXA.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nome}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="campo campo-largo">
                  <span>Buscar pelo nome</span>
                  <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: DAS, folha, balancete" />
                </label>
              </CartaoFiltros>
            )}
            {!dados.docs.length ? (
              <EstadoVazio
                icone="caixa"
                titulo="Caixa vazia"
                acao={
                  podePublicar && (
                    <button className="btn-primario" onClick={() => setPublicando(true)}>
                      <Icone nome="importar" className="h-4 w-4" />
                      Publicar documentos
                    </button>
                  )
                }
              >
                Nada publicado ainda para este cliente. Use “Publicar documentos” ou marque “Mostrar ao cliente” nos anexos das tarefas.
              </EstadoVazio>
            ) : !lista.length ? (
              <EstadoVazio
                icone="filtro"
                titulo="Nenhum documento neste filtro"
                acao={
                  <button className="btn" onClick={limpar}>
                    <Icone nome="cancelar" className="h-4 w-4" />
                    Limpar filtros
                  </button>
                }
              >
                Troque a área ou a busca.
              </EstadoVazio>
            ) : (
              <QuadroTabela rotulo="Documentos da caixa">
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Área</th>
                    <th>Competência</th>
                    <th>Publicado</th>
                    <th>Visto por</th>
                    <th>Aviso</th>
                    <th>SharePoint</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {lista.map((d) => {
                    const vistos = vistosDe(d.id);
                    const s = situacaoAviso(d.id);
                    return (
                      <tr key={d.id}>
                        <td className="celula-titulo">
                          <button
                            className="inline-flex max-w-full items-center gap-1.5 text-left hover:underline"
                            onClick={() => abrirArquivo(d.caminho, d.nome).catch((e) => mostrar(traduzirErro(e), "erro"))}
                            title="Baixar"
                          >
                            <Icone nome="baixar" className="h-4 w-4 shrink-0 text-[var(--destaque-escuro)]" />
                            <span className="min-w-0 break-all">{d.nome}</span>
                          </button>
                          {d.tamanho != null && <span className="block text-xs text-neutral-500">{fmtTamanho(d.tamanho)}</span>}
                        </td>
                        <td data-rotulo="Área">{nomeArea(d.caixa_area)}</td>
                        <td data-rotulo="Competência">{competenciaBR(d.competencia) || "—"}</td>
                        <td data-rotulo="Publicado" className="whitespace-nowrap">
                          {fmtData((d.publicado_em ?? d.enviado_em).slice(0, 10))}
                        </td>
                        <td data-rotulo="Visto por">
                          {vistos.length ? (
                            <span
                              className="text-sm"
                              title={vistos.map((v) => `${nomePessoa(v.user_id)} em ${fmtData(v.visto_em.slice(0, 10))}`).join("\n")}
                            >
                              <Chip tom="verde">{plural(vistos.length, "pessoa")}</Chip>
                              <span className="block text-xs text-neutral-500">{vistos.map((v) => nomePessoa(v.user_id)).join(", ")}</span>
                            </span>
                          ) : (
                            <Chip tom="ambar">Ninguém ainda</Chip>
                          )}
                        </td>
                        <td data-rotulo="Aviso">
                          <Chip tom={s.tom}>{s.texto}</Chip>
                        </td>
                        <td data-rotulo="SharePoint">
                          <CopiaSharepoint doc={d} aoReenviar={() => reenviarCopia(d)} />
                        </td>
                        <td className="text-right">
                          {papel === "admin" && (
                            <button className="btn-perigo" onClick={() => setRetirando(d)}>
                              <Icone nome="lixeira" className="h-4 w-4" />
                              Retirar
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </QuadroTabela>
            )}
          </div>

          <section className="cartao h-fit p-4" aria-label="Quem recebe os avisos">
            <h2 className="flex items-center gap-2 font-semibold text-[var(--marca)]">
              <Icone nome="sino" className="h-4 w-4" />
              Quem recebe os avisos
            </h2>
            <p className="mb-3 text-xs text-neutral-500">
              Todas as pessoas ativas do Portal deste cliente. Para incluir alguém, use Atendimento › Acessos do portal.
            </p>
            {!pessoasAtivas.length ? (
              <p className="text-sm text-neutral-500">
                Ninguém deste cliente tem acesso ao Portal ainda: os documentos ficam guardados, mas não há quem avisar.
              </p>
            ) : (
              <ul className="space-y-3 text-sm">
                {pessoasAtivas.map((p) => (
                  <li key={p.user_id} className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block font-medium">{p.nome || p.email}</span>
                      <span className="block break-all text-xs text-neutral-500">{p.email}</span>
                      <span className="mt-1 flex flex-wrap gap-1">
                        <Chip tom={p.avisar_email ? "verde" : "neutro"}>{p.avisar_email ? "E-mail" : "Sem e-mail"}</Chip>
                        <Chip tom={p.avisar_whatsapp && p.celular ? "verde" : "neutro"}>
                          {p.celular ? (p.avisar_whatsapp ? "WhatsApp" : "Sem WhatsApp") : "Sem celular"}
                        </Chip>
                      </span>
                    </span>
                    {pode("atendimento", "gerir") && (
                      <button className="btn-acao" onClick={() => setContato(p)} aria-label={`Editar contato de ${p.nome || p.email}`}>
                        <Icone nome="editar" className="h-4 w-4" />
                        Editar
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
          {papel === "admin" && <PastaSharepoint avisar={mostrar} />}
        </div>
      )}

      {lote && (
        <PublicarEmLote
          org={org.id}
          clientes={ativos}
          hoje={hoje}
          aoFechar={() => setLote(false)}
          aoPublicar={(n, c) => {
            setLote(false);
            mostrar(
              `${plural(n, "documento publicado", "documentos publicados")} em ${plural(c, "cliente", "clientes")}. Os avisos saem em alguns minutos.`,
            );
            consulta.recarregar();
          }}
        />
      )}
      {publicando && cli && (
        <JanelaPublicar
          org={org.id}
          cliente={cli.id}
          nomeDoCliente={nomeCliente(cli)}
          hoje={hoje}
          aoFechar={() => setPublicando(false)}
          aoPublicar={(n) => {
            setPublicando(false);
            mostrar(
              `${plural(n, "documento publicado", "documentos publicados")} na caixa de ${nomeCliente(cli)}. O aviso sai em alguns minutos.`,
            );
            consulta.recarregar();
          }}
        />
      )}
      {retirando && (
        <JanelaMotivo
          titulo="Retirar documento da caixa"
          descricao={<>“{retirando.nome}” some do Portal do cliente. O registro fica no histórico com o motivo.</>}
          botao="Retirar documento"
          aoConfirmar={async (motivo) => {
            const { error } = await supabase().rpc("hub_arquivo_retirar", { p_arquivo: retirando.id, p_motivo: motivo });
            if (error) throw error;
            setRetirando(null);
            mostrar("Documento retirado da caixa.");
            consulta.recarregar();
          }}
          aoFechar={() => setRetirando(null)}
        />
      )}
      {contato && cli && (
        <JanelaContato
          pessoa={contato}
          cliente={cli.id}
          aoFechar={() => setContato(null)}
          aoSalvar={() => {
            setContato(null);
            mostrar("Contato de aviso atualizado.");
            consulta.recarregar();
          }}
        />
      )}
    </div>
  );
}

/** Janela de publicar: um ou vários arquivos, todos com a mesma área e competência. */
function JanelaPublicar({
  org,
  cliente,
  nomeDoCliente,
  hoje,
  aoFechar,
  aoPublicar,
}: {
  org: string;
  cliente: string;
  nomeDoCliente: string;
  hoje: string;
  aoFechar: () => void;
  aoPublicar: (n: number) => void;
}) {
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [area, setArea] = useState<AreaCaixa>("fiscal");
  const [mes, setMes] = useState(mesAnterior(hoje));
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function publicar() {
    if (!arquivos.length) return setErro("Escolha pelo menos um arquivo.");
    setOcupado(true);
    setErro("");
    let feitos = 0;
    try {
      for (const f of arquivos) {
        await publicarNaCaixa({ org, cliente, area, competencia: competenciaDoMes(mes), arquivo: f, nome: f.name });
        feitos++;
      }
      aoPublicar(feitos);
    } catch (e) {
      setErro(
        feitos ? `${plural(feitos, "arquivo publicado", "arquivos publicados")}; o seguinte falhou: ${traduzirErro(e)}` : traduzirErro(e),
      );
      setOcupado(false);
    }
  }

  return (
    <Modal
      titulo="Publicar documentos"
      descricao={`Vão para a caixa de ${nomeDoCliente} e todas as pessoas do cliente recebem o aviso.`}
      aoFechar={aoFechar}
      largura="2xl"
      avisoRodape={erro && <span className="text-sm text-red-700">{erro}</span>}
      rodape={
        <>
          <button className="btn-primario" onClick={() => void publicar()} disabled={ocupado}>
            <Icone nome="enviar" className="h-4 w-4" />
            {ocupado ? "Publicando…" : "Publicar"}
          </button>
          <button className="btn" onClick={aoFechar} disabled={ocupado}>
            <Icone nome="voltar" className="h-4 w-4" />
            Voltar
          </button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="campo">
          <span>Área</span>
          <select value={area} onChange={(e) => setArea(e.target.value as AreaCaixa)}>
            {AREAS_CAIXA.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Competência</span>
          <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </label>
      </div>
      <CampoArquivo
        multiplo
        aoEscolher={(l) => setArquivos(l)}
        titulo="Arraste os documentos aqui ou clique para escolher"
        dica="Guias, folha, balancete, contratos… Pode escolher vários de uma vez."
        escolhido={arquivos.length ? arquivos.map((f) => f.name).join(", ") : null}
        ocupado={ocupado}
      />
    </Modal>
  );
}

/** Celular e canais de aviso de uma pessoa do Portal (portal_contato_salvar). */
function JanelaContato({
  pessoa,
  cliente,
  aoFechar,
  aoSalvar,
}: {
  pessoa: Pessoa;
  cliente: string;
  aoFechar: () => void;
  aoSalvar: () => void;
}) {
  const [celular, setCelular] = useState(pessoa.celular ?? "");
  const [email, setEmail] = useState(pessoa.avisar_email);
  const [zap, setZap] = useState(pessoa.avisar_whatsapp);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  async function salvar() {
    setOcupado(true);
    const { error } = await supabase().rpc("portal_contato_salvar", {
      p_cliente: cliente,
      p_email: pessoa.email,
      p_celular: celular,
      p_avisar_email: email,
      p_avisar_whatsapp: zap,
    });
    if (error) {
      setErro(traduzirErro(error));
      setOcupado(false);
    } else aoSalvar();
  }
  return (
    <Modal
      titulo={`Avisos de ${pessoa.nome || pessoa.email}`}
      descricao="Por onde esta pessoa recebe o aviso de documento novo na caixa."
      aoFechar={aoFechar}
      avisoRodape={erro && <span className="text-sm text-red-700">{erro}</span>}
      rodape={
        <>
          <button className="btn-primario" onClick={() => void salvar()} disabled={ocupado}>
            <Icone nome="check" className="h-4 w-4" />
            {ocupado ? "Salvando…" : "Salvar"}
          </button>
          <button className="btn" onClick={aoFechar} disabled={ocupado}>
            <Icone nome="voltar" className="h-4 w-4" />
            Voltar
          </button>
        </>
      }
    >
      <label className="campo">
        <span>Celular (WhatsApp)</span>
        <input inputMode="tel" value={celular} onChange={(e) => setCelular(e.target.value)} placeholder="(11) 99999-9999" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} />
        Avisar por e-mail ({pessoa.email})
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={zap} onChange={(e) => setZap(e.target.checked)} />
        Avisar por WhatsApp
      </label>
    </Modal>
  );
}

/** Situação da cópia do documento no SharePoint (141): link quando copiado; motivo e "Tentar de novo" quando falhou. */
function CopiaSharepoint({ doc, aoReenviar }: { doc: Doc; aoReenviar: () => void }) {
  if (doc.sharepoint_url)
    return (
      <a className="btn-acao" href={doc.sharepoint_url} target="_blank" rel="noreferrer">
        <Icone nome="externo" className="h-4 w-4" />
        Abrir
      </a>
    );
  if (doc.sharepoint_tentativas >= 5)
    return (
      <span className="block">
        <span title={doc.sharepoint_erro ?? ""}>
          <Chip tom="vermelho">Não copiou</Chip>
        </span>
        <button className="btn-acao mt-1" onClick={aoReenviar}>
          <Icone nome="atualizar" className="h-4 w-4" />
          Tentar de novo
        </button>
      </span>
    );
  return (
    <span title={doc.sharepoint_erro ?? "A cópia sai em até 10 minutos"}>
      <Chip tom={doc.sharepoint_erro ? "ambar" : "azul"}>{doc.sharepoint_erro ? "Tentando de novo" : "Na fila"}</Chip>
    </span>
  );
}

interface ConfigSharepoint {
  org_id: string;
  site: string;
  biblioteca: string;
  pasta: string;
  subpasta: string;
  ativo: boolean;
  ultima_execucao: string | null;
  ultimo_resultado: string | null;
}

/** Destino da cópia no SharePoint (só o administrador vê): onde grava e o teste de conexão. */
function PastaSharepoint({ avisar }: { avisar: (m: string, tipo?: "erro") => void }) {
  const consulta = useConsulta(
    useCallback(async () => {
      const r = await supabase().from("caixa_sharepoint").select("*").maybeSingle();
      return exigir(r) as ConfigSharepoint | null;
    }, []),
  );
  const [testando, setTestando] = useState(false);
  const c = consulta.dados;
  async function testar() {
    setTestando(true);
    const { data, error } = await supabase().functions.invoke("caixa-sharepoint", { body: { acao: "testar" } });
    setTestando(false);
    if (error) return avisar("Não foi possível testar agora. Tente de novo em instantes.", "erro");
    const r = data as { ok?: boolean; mensagem?: string; erro?: string };
    avisar(r.mensagem ?? r.erro ?? "Teste concluído.", r.ok ? undefined : "erro");
    consulta.recarregar();
  }
  return (
    <section className="cartao h-fit p-4 lg:col-start-2" aria-label="Cópia no SharePoint">
      <h2 className="flex items-center gap-2 font-semibold text-[var(--marca)]">
        <Icone nome="pasta" className="h-4 w-4" />
        Cópia no SharePoint
      </h2>
      {!c ? (
        <p className="mt-2 text-sm text-neutral-500">{consulta.erro ?? "Sem pasta configurada."}</p>
      ) : (
        <div className="mt-2 space-y-2 text-sm">
          <p className="break-all text-xs text-neutral-600">
            {c.site.replace(/^https:\/\//, "")} › {c.biblioteca} › {c.pasta} › CLIENTE - CNPJ › {c.subpasta} › área › mês
          </p>
          <Chip tom={c.ativo ? "verde" : "neutro"}>{c.ativo ? "Ligada" : "Desligada"}</Chip>
          {c.ultimo_resultado && (
            <p className="text-xs text-neutral-500">
              Última rodada{c.ultima_execucao ? ` em ${fmtData(c.ultima_execucao.slice(0, 10))}` : ""}: {c.ultimo_resultado}
            </p>
          )}
          <button className="btn" onClick={() => void testar()} disabled={testando}>
            <Icone nome="atualizar" className="h-4 w-4" />
            {testando ? "Testando…" : "Testar conexão"}
          </button>
        </div>
      )}
    </section>
  );
}
