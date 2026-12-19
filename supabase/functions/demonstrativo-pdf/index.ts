// Edge Function: gera o PDF completo das demonstrações no padrão MDC e, quando tudo o que entra nele está
// publicado e há certificado A1 cadastrado, assina digitalmente.
// Pode ser de um mês (o balancete pedido) ou do período escolhido na tela (trimestre, semestre, ano): nesse caso o
// cálculo é refeito aqui, com as mesmas regras da tela (selecaoPeriodo.ts), só com meses publicados, para que
// ninguém consiga mandar números próprios para um documento assinado pela MDC.
// O acesso aos balancetes segue as regras do banco (RLS) do usuário que pediu.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { gerarPdf } from "./pdf.ts";
import type { Escritorio } from "./pdf.ts";
import { assinar, assinarNoLedgra, reservarCampo, type Signatario } from "./assinatura.ts";
import { somarDfc, somarDre } from "./demonstracoes.ts";
import type { Demonstracoes, Dfc } from "./demonstracoes.ts";
import type { Alerta, Linha, Resumo } from "./balancete.ts";
import { VISOES, listarMeses, mesmoPeriodoAnoAnterior, quantosPeriodos, rotuloEscolha, selecionar } from "./selecaoPeriodo.ts";
import { situacaoPdf } from "./pdfPeriodo.ts";
import type { Escolha, RegPeriodo, Visao } from "./selecaoPeriodo.ts";
import { combinarLinhas } from "./linhasPeriodo.ts";
import { chaveSecreta, chavePublica } from "../_compartilhado/chaves.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "content-disposition, x-assinado, x-assinado-empresa, x-assinante-empresa, x-aviso-assinatura",
};


// logo da organização (enviada no Hub e guardada no Storage); cache por caminho
const cacheLogo = new Map<string, Uint8Array | null>();

async function baixar(url: string): Promise<Uint8Array | null> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    return new Uint8Array(await r.arrayBuffer());
  } catch {
    return null;
  }
}

/** "48140121000165" → "48.140.121/0001-65"; o que não tiver 14 números fica como veio (ou vazio). */
function mascaraCnpj(c: string | null | undefined): string | undefined {
  const d = String(c ?? "").replace(/\D/g, "");
  if (d.length !== 14) return c?.trim() || undefined;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

const CAMPOS_LINHA = "classificacao,codigo,descricao,nivel,analitica,saldo_anterior,debitos,creditos,saldo_atual,grupo";

/** Todas as linhas do balancete, página por página: a API do Supabase corta cada consulta em 1.000 linhas sem avisar. */
// deno-lint-ignore no-explicit-any
async function lerTodasLinhas(sb: SupabaseClient<any>, balanceteId: string) {
  const data: Record<string, unknown>[] = [];
  for (;;) {
    const r = await sb
      .from("portal_balancete_linhas")
      .select(CAMPOS_LINHA)
      .eq("balancete_id", balanceteId)
      .order("classificacao")
      .order("id")
      .range(data.length, data.length + 999);
    if (r.error) return { data: null, error: r.error };
    if (!r.data?.length) return { data, error: null };
    data.push(...(r.data as Record<string, unknown>[]));
    if (data.length > 200_000) return { data: null, error: new Error("balancete grande demais") };
  }
}

/** Período pedido pela tela; null quando não veio (PDF do mês) e "invalido" quando veio errado. */
function lerEscolha(x: unknown): Escolha | null | "invalido" {
  if (x == null) return null;
  const o = x as Record<string, unknown>;
  const ano = Number(o.ano),
    numero = Number(o.numero),
    visao = String(o.visao) as Visao;
  if (!VISOES.some((v) => v.id === visao)) return "invalido";
  if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) return "invalido";
  if (!Number.isInteger(numero) || numero < 1 || numero > quantosPeriodos(visao)) return "invalido";
  return { ano, visao, numero };
}

const num = (x: Record<string, unknown>) =>
  ({
    ...x,
    saldo_anterior: Number(x.saldo_anterior),
    debitos: Number(x.debitos),
    creditos: Number(x.creditos),
    saldo_atual: Number(x.saldo_atual),
  }) as unknown as Linha;

const json = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { erro: "Use POST." });
  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { erro: "Faça login para baixar o PDF." });
  let id = "";
  let escolha: Escolha | null | "invalido" = null;
  let soDemonstracoes = false; // PDF só com Balanço, DRE e balancete (19/12/2026)
  let soContador = false; // "só a assinatura do contador": o sócio assina depois, por conta própria (19/12/2026)
  try {
    const corpo = await req.json();
    id = String(corpo.balancete_id ?? "");
    soDemonstracoes = corpo.so_demonstracoes === true;
    soContador = corpo.so_contador === true;
    escolha = lerEscolha(corpo.periodo);
  } catch {
    /* corpo inválido */
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json(400, { erro: "Balancete inválido." });
  if (escolha === "invalido") return json(400, { erro: "Período inválido. Escolha o período de novo na tela." });

  const url = Deno.env.get("SUPABASE_URL")!;
  const usuario = createClient(url, chavePublica(), { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const servico = createClient(url, chaveSecreta(), { auth: { persistSession: false } });

  // 1. o próprio usuário precisa conseguir ler o balancete (equipe com acesso ou cliente com o mês publicado)
  let { data: b } = await usuario.from("portal_balancetes").select("*").eq("id", id).maybeSingle();
  if (!b) return json(404, { erro: "Balancete não encontrado ou sem permissão." });

  // período de um mês só: é o PDF daquele mês (pode ser outro mês que não o aberto na tela)
  if (escolha?.visao === "mensal") {
    const competencia = `${escolha.ano}-${String(escolha.numero).padStart(2, "0")}-01`;
    const { data: m } = await usuario.from("portal_balancetes").select("*").eq("cliente_id", b.cliente_id).eq("competencia", competencia).maybeSingle();
    if (!m) return json(404, { erro: `Não há balancete de ${rotuloEscolha(escolha)} para baixar.` });
    b = m;
    id = String(m.id);
    escolha = null;
  }
  // e-mail de quem pediu: vai no registro de uso do certificado da empresa no Ledgra Cofre
  const { data: quem } = await usuario.auth.getUser();
  const email = quem?.user?.email ?? "";
  if (escolha) return await pdfDoPeriodo(usuario, servico, b, escolha, soDemonstracoes, email, soContador);
  if (!b.demonstracoes) return json(409, { erro: "As demonstrações deste mês ainda não foram geradas. Peça à MDC para reprocessar o balancete." });

  const ano = String(b.competencia).slice(0, 4);
  const [linhas, hist, cli, par] = await Promise.all([
    lerTodasLinhas(usuario, id),
    // acumulado: só meses publicados (revisados) + o próprio mês; rascunho nunca entra no PDF
    usuario.from("portal_balancetes").select("competencia,resumo,demonstracoes").eq("cliente_id", b.cliente_id).gte("competencia", `${ano}-01-01`).lte("competencia", b.competencia).or(`status.eq.publicado,id.eq.${id}`).order("competencia"),
    servico.from("clientes").select("id,razao_social,cnpj").eq("id", b.cliente_id).single(),
    usuario.from("portal_pareceres").select("texto,status,contador_nome,contador_crc,versao").eq("balancete_id", id).order("versao", { ascending: false }),
  ]);
  if (linhas.error) return json(500, { erro: "Não foi possível ler todas as contas do balancete. Tente de novo em instantes." });
  const pareceres = (par.data ?? []) as { texto: string; status: string; contador_nome: string | null; contador_crc: string | null }[];
  const parecer = pareceres.find((p) => p.status === "publicado") ?? (b.status !== "publicado" ? pareceres[0] : undefined) ?? null;

  // acumulado do ano somando os meses (quando todos os meses do ano estão disponíveis)
  const demo = b.demonstracoes as Demonstracoes;
  const meses = (hist.data ?? []) as { competencia: string; resumo: Resumo; demonstracoes: Demonstracoes | null }[];
  const completo = demo.periodo.dias <= 31 && meses.length === Number(String(b.competencia).slice(5, 7)) && meses.length > 1;
  const acumulado = completo
    ? {
        titulo: `Acumulado ${ano}`,
        dre: somarDre(meses.map((m) => m.resumo.mes)),
        dfc: somarDfc(meses.map((m) => m.demonstracoes?.dfc).filter((x): x is Dfc => !!x)),
      }
    : null;

  return await finalizar(servico, b.org_id, b.status === "publicado", (cli.data ?? null) as Cliente | null, email, soContador, {
    competencia: b.competencia,
    status: b.status,
    resumo: b.resumo,
    indices: b.indices,
    alertas: b.alertas ?? [],
    demonstracoes: demo,
    acumulado,
    linhas: (linhas.data ?? []).map(num),
    comentario: b.comentario,
    parecer,
    apenasDemonstracoes: soDemonstracoes,
  });
});

type Cliente = { id?: string; razao_social: string; cnpj: string | null };
type Dados = Omit<Parameters<typeof gerarPdf>[0], "empresa" | "cnpj" | "logo" | "assinatura" | "assinaturaEmpresa">;
// deno-lint-ignore no-explicit-any
type Sb = SupabaseClient<any>;

/** PDF completo do período escolhido (trimestre, semestre ou ano), só com meses publicados. */
// deno-lint-ignore no-explicit-any
async function pdfDoPeriodo(
  usuario: Sb, servico: Sb, ref: any, escolha: Escolha, soDemonstracoes: boolean, email: string, soContador: boolean,
) {
  const { data, error } = await usuario
    .from("portal_balancetes")
    .select("id,competencia,status,resumo,indices,alertas,demonstracoes,periodo_inicio")
    .eq("cliente_id", ref.cliente_id)
    .eq("status", "publicado")
    .gte("competencia", `${escolha.ano - 1}-01-01`)
    .lte("competencia", `${escolha.ano}-12-01`)
    .order("competencia");
  if (error) return json(500, { erro: "Não foi possível ler os balancetes do período. Tente de novo em instantes." });
  type Reg = RegPeriodo & { id: string; alertas: Alerta[] | null };
  const hist = (data ?? []) as Reg[];
  const sel = selecionar(hist, escolha);
  if (!sel) return json(404, { erro: `Nenhum mês de ${rotuloEscolha(escolha)} foi publicado ainda.` });
  // período com mês publicado faltando antes do último: os números não fechariam, então não gera
  const sit = situacaoPdf(sel.meses, sel.importados);
  if (sit.tipo === "lacuna")
    return json(409, { erro: `Para baixar o PDF de ${sel.rotulo}, publique antes: ${listarMeses(sit.faltam)}.` });
  const parcial = sit.tipo === "parcial";
  const base = sel.base.demonstracoes;
  if (!base || !sel.ag.dfc || !sel.ag.balanco || sel.registros.some((r) => !r.demonstracoes))
    return json(409, { erro: `Algum mês de ${sel.rotulo} está sem as demonstrações geradas. Peça à MDC para reprocessar os balancetes do período.` });

  const lidas = await Promise.all(sel.registros.map((r) => lerTodasLinhas(usuario, r.id)));
  if (lidas.some((l) => l.error)) return json(500, { erro: "Não foi possível ler todas as contas do período. Tente de novo em instantes." });
  const linhas = combinarLinhas(lidas.map((l) => (l.data ?? []).map(num)));

  // comparação só entre períodos inteiros (parcial contra ano completo não diz nada)
  const ant = mesmoPeriodoAnoAnterior(hist, escolha);
  const anterior = !parcial && ant && situacaoPdf(ant.meses, ant.importados).tipo === "completo" ? ant : null;
  const dias = Math.round((Date.parse(sel.fim) - Date.parse(sel.inicio)) / 864e5) + 1;
  const { data: cli } = await servico.from("clientes").select("id,razao_social,cnpj").eq("id", ref.cliente_id).single();
  // assina todo período montado com meses publicados, completo ou parcial (decisão do Edvaldo, 18/12/2026);
  // o parcial continua identificado no título, no selo e na linha de completude
  return await finalizar(servico, ref.org_id, true, (cli ?? null) as Cliente | null, email, soContador, {
    competencia: sel.base.competencia,
    status: "publicado",
    resumo: sel.ag.resumo,
    indices: sel.ag.indices,
    alertas: sel.base.alertas ?? [],
    demonstracoes: {
      periodo: { inicio: sel.inicio, fim: sel.fim, dias },
      balanco: sel.ag.balanco,
      dfc: sel.ag.dfc,
      cruzamento: sel.ag.cruzamento ?? base.cruzamento,
      saude: sel.ag.saude ?? base.saude,
    },
    acumulado: anterior ? { titulo: anterior.rotulo, dre: anterior.ag.dre, dfc: anterior.ag.dfc } : null,
    linhas,
    comentario: null,
    parecer: null,
    rotulo: parcial ? `${sel.rotulo} (parcial)` : sel.rotulo,
    completude:
      sel.fonte === "acumulado"
        ? sel.completude
        : parcial
          ? `Período parcial: ${listarMeses(sel.importados)} publicados · ainda não entraram ${listarMeses(sit.faltam)}`
          : `${sel.meses.length} de ${sel.meses.length} meses publicados`,
    parcial,
    apenasDemonstracoes: soDemonstracoes,
  });
}

/** Logo, certificados, geração e assinaturas: comum ao PDF do mês e ao do período.
 * Assinaturas (19/12/2026): 1º a empresa (e-CNPJ no Ledgra Cofre, só com a autorização do cliente — migração 146),
 * 2º o contador (e-CPF do cofre do HUB; sem ele, o e-CNPJ da organização). Só o que está publicado é assinado. */
async function finalizar(
  servico: Sb, orgId: string, publicado: boolean, cli: Cliente | null, email: string, soContador: boolean, dados: Dados,
) {
  const b = { org_id: orgId };
  // 2. certificados
  type Cert = { pfx: string; senha: string; titular: string; emissor: string; valido_ate: string; crc?: string | null };
  const valido = (c: Cert | null) => (c && new Date(c.valido_ate) > new Date() ? c : null);
  let cert: Cert | null = null;
  let empresaPlanejada = false;
  if (publicado) {
    const { data: ct } = await servico.rpc("cert_contador_obter", { p_org: b.org_id });
    cert = valido((ct as Cert[] | null)?.[0] ?? null);
    if (!cert) {
      // sem e-CPF: o e-CNPJ do escritório, com o CRC do escritório (146)
      const { data } = await servico.rpc("cert_obter", { p_org: b.org_id });
      cert = valido((data as Cert[] | null)?.[0] ?? null);
      if (cert) {
        const { data: c } = await servico.from("hub_certificados").select("crc").eq("org_id", b.org_id).maybeSingle();
        cert.crc = (c as { crc: string | null } | null)?.crc ?? null;
      }
    }
    // pela empresa: sempre que houver CNPJ, salvo "só a assinatura do contador" (o sócio assina depois)
    empresaPlanejada = !!cert && !soContador && String(cli?.cnpj ?? "").replace(/\D/g, "").length === 14;
  }

  const { data: orgRow } = await servico.from("organizacoes").select("logo_url,nome,cnpj,gestao_cliente_id").eq("id", b.org_id).single();
  const org = orgRow as { logo_url: string | null; nome: string | null; cnpj: string | null; gestao_cliente_id: string | null } | null;
  const logoUrl = org?.logo_url ?? "";
  // papel timbrado com os dados do cadastro (empresa da Gestão da organização); o que faltar fica com o padrão MDC (D-11)
  let escritorio: Partial<Escritorio> | null = null;
  if (org?.gestao_cliente_id) {
    const { data: emp } = await servico.from("clientes").select("razao_social,cnpj,cidade,uf").eq("id", org.gestao_cliente_id).maybeSingle();
    const e = emp as { razao_social: string | null; cnpj: string | null; cidade: string | null; uf: string | null } | null;
    if (e) escritorio = { razao: e.razao_social ?? undefined, cnpj: mascaraCnpj(e.cnpj), cidadeUf: e.cidade && e.uf ? `${e.cidade}/${e.uf}` : undefined };
  } else if (org?.cnpj) escritorio = { razao: org.nome ?? undefined, cnpj: mascaraCnpj(org.cnpj) };
  // contatos e responsável técnico do papel timbrado (Configurações › Organização e painel, migração 052)
  const { data: papel } = await servico
    .from("org_papel_timbrado")
    .select("telefone,site,email,instagram,responsavel,crc")
    .eq("org_id", b.org_id)
    .maybeSingle();
  if (papel) {
    const t = papel as Record<string, string | null>;
    const contatos: Partial<Escritorio> = {};
    for (const k of ["telefone", "site", "email", "instagram", "responsavel", "crc"] as const) if (t[k]) contatos[k] = t[k] as string;
    escritorio = { ...(escritorio ?? {}), ...contatos };
  }
  // só a logo da própria organização (Storage) ou do site da MDC
  const permitida =
    (logoUrl.startsWith("storage:") && logoUrl.slice(8).startsWith(`${b.org_id}/`) && !logoUrl.includes("..")) ||
    /^https:\/\/(www\.)?mdcassessoria\.com\//.test(logoUrl);
  if (logoUrl && permitida && !cacheLogo.has(logoUrl)) {
    if (logoUrl.startsWith("storage:")) {
      const { data: arq } = await servico.storage.from("hub-arquivos").download(logoUrl.slice(8));
      cacheLogo.set(logoUrl, arq ? new Uint8Array(await arq.arrayBuffer()) : null);
    } else cacheLogo.set(logoUrl, await baixar(logoUrl));
  }
  const logo = cacheLogo.get(logoUrl) ?? null;

  const cliente = cli ?? { razao_social: "Empresa", cnpj: null };
  const cnpjEmpresa = String(cliente.cnpj ?? "").replace(/\D/g, "");
  const montar = async (comEmpresa: boolean) =>
    await gerarPdf({
      ...dados,
      empresa: cliente.razao_social,
      cnpj: cliente.cnpj,
      assinatura: cert
        ? { titular: cert.titular, emissor: cert.emissor, validade: cert.valido_ate.slice(0, 10).split("-").reverse().join("/"), crc: cert.crc ?? null }
        : null,
      assinaturaEmpresa: comEmpresa && quemEmpresa
        ? { razao: cliente.razao_social, cnpj: mascaraCnpj(cnpjEmpresa) ?? cnpjEmpresa, ...quemEmpresa }
        : null,
      logo,
      escritorio,
    });

  let quemEmpresa: Signatario | null = null;
  let bytes: Uint8Array;
  let assinado = false;
  let assinadoEmpresa = false;
  let aviso = "";
  if (cert) {
    try {
      const pfx = Uint8Array.from(atob(cert.pfx), (c) => c.charCodeAt(0));
      const contador = {
        nome: cert.titular,
        motivo: "Responsável técnico pelas demonstrações contábeis",
        local: "Bragança Paulista/SP",
        contato: "MDC Assessoria Contábil",
      };
      let base: Uint8Array | null = null;
      if (empresaPlanejada) {
        // 1ª assinatura: pela empresa, pelo Ledgra (e-CPF do sócio, senão e-CNPJ). Primeiro pergunta QUEM assina, para
        // o quadro de assinaturas do PDF dizer o nome certo; depois manda o PDF com o campo reservado.
        const { data: token } = await servico.rpc("integracao_token_ler", { p_sistema: "ledgra" });
        const semToken = { ok: false as const, motivo: "a ligação com o Ledgra não está configurada no HUB" };
        const consulta = token ? await assinarNoLedgra(null, cnpjEmpresa, email, String(token)) : semToken;
        if (consulta.ok) {
          quemEmpresa = consulta.quem;
          const comCampo = reservarCampo(await (await montar(true)).save({ useObjectStreams: false }), {
            nome: consulta.quem.titular || cliente.razao_social,
            motivo: "Administração da empresa: aprova as demonstrações contábeis",
            local: "Brasil",
            contato: cliente.razao_social,
          });
          const r = await assinarNoLedgra(comCampo, cnpjEmpresa, email, String(token));
          if (r.ok && r.pdf) {
            base = r.pdf;
            assinadoEmpresa = true;
          } else aviso = `Sem a assinatura da empresa: ${r.ok ? "o Ledgra não devolveu o PDF" : r.motivo}. O PDF saiu só com a assinatura do contador.`;
        } else aviso = `Sem a assinatura da empresa: ${consulta.motivo}. O PDF saiu só com a assinatura do contador.`;
        if (!assinadoEmpresa) quemEmpresa = null;
      }
      // sem a da empresa: o PDF é refeito sem a linha da empresa no quadro de assinaturas
      if (!base) base = await (await montar(false)).save({ useObjectStreams: false });
      bytes = await assinar(base, pfx, cert.senha, contador);
      assinado = true;
    } catch (e) {
      console.error("falha ao assinar", e);
      cert = null; // o quadro de assinatura não pode aparecer num PDF que saiu sem assinatura
      bytes = await (await montar(false)).save();
      assinadoEmpresa = false;
      aviso = "Não foi possível assinar o PDF agora. Ele saiu sem assinatura.";
    }
  } else bytes = await (await montar(false)).save();

  const quando = dados.rotulo ? dados.rotulo.replace(/\s+/g, "-") : String(dados.competencia).slice(0, 7);
  const nome = `MDC-${cliente.razao_social.split(" ").slice(0, 2).join("-")}-${quando}${dados.apenasDemonstracoes ? "-demonstracoes" : ""}${assinado ? "-assinado" : ""}.pdf`
    .normalize("NFD")
    .replace(/[^\w.-]/g, "");
  return new Response(bytes as unknown as BodyInit, {
    headers: { ...CORS, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${nome}"`, "x-assinado": assinado ? "1" : "0",
      "x-assinado-empresa": assinadoEmpresa ? "1" : "0",
      "x-assinante-empresa": assinadoEmpresa ? (quemEmpresa?.tipo ?? "") : "",
      // aviso em texto simples (cabeçalho HTTP não leva acento cru)
      "x-aviso-assinatura": encodeURIComponent(aviso),
    },
  });
}
