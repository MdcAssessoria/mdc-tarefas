// Ler de volta uma proposta em PDF gerada pelo HUB (15/12/2026, pedido do Edvaldo: "ideal é ter como editar").
// As propostas geradas antes da 142 não guardaram os dados; como o PDF é desenhado pelo próprio HUB (propostaPdf.ts),
// os textos têm posição e tamanho conhecidos e dá para reconstruir os dados para a janela de edição.
//  - trechosDoPdf: abre o PDF (pdf-lib), descomprime o conteúdo das páginas e devolve cada texto com página, x, y,
//    tamanho e negrito;
//  - dadosDaPropostaPdf: puro, monta os campos da proposta a partir dos trechos (testado em ida e volta com o PDF
//    gerado). O que não está no PDF (e-mail, WhatsApp, cidade) vem da oportunidade na tela.
// Se o layout do propostaPdf.ts mudar, confira as posições usadas aqui (o teste de ida e volta acusa).
import { PDFArray, PDFDocument, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import type { PDFStream } from "pdf-lib";
import type { DadosProposta, EmpresaProposta } from "./proposta";

export interface Trecho {
  pag: number;
  x: number;
  y: number;
  tam: number;
  negrito: boolean;
  t: string;
}

const W = 595.28;
const M = 56;
const LU = W - 2 * M;

/** Texto de cada página, na ordem em que foi desenhado. */
export async function trechosDoPdf(bytes: Uint8Array): Promise<Trecho[]> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const fontesNegrito = new Set<string>();
  const trechos: Trecho[] = [];
  doc.getPages().forEach((p, pag) => {
    const c = p.node.Contents();
    const streams = (c instanceof PDFArray ? c.asArray().map((r) => doc.context.lookup(r)) : [c]) as PDFStream[];
    for (const s of streams) {
      if (!s) continue;
      const bruto = s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getContents();
      const txt = new TextDecoder("latin1").decode(bruto);
      for (const bloco of txt.split("BT").slice(1)) {
        const f = /\/(\S+) ([\d.]+) Tf/.exec(bloco);
        const pos = /1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm/.exec(bloco);
        const hex = /<([0-9A-Fa-f]*)> Tj/.exec(bloco);
        if (!f || !pos || !hex) continue;
        if (/Bold/i.test(f[1])) fontesNegrito.add(f[1]);
        const bytesTxt = new Uint8Array((hex[1].match(/../g) ?? []).map((h) => parseInt(h, 16)));
        trechos.push({
          pag,
          x: Number(pos[1]),
          y: Number(pos[2]),
          tam: Number(f[2]),
          negrito: fontesNegrito.has(f[1]),
          t: new TextDecoder("windows-1252").decode(bytesTxt),
        });
      }
    }
  });
  return trechos;
}

const perto = (a: number, b: number, tol = 1.5) => Math.abs(a - b) <= tol;
const reais = (s: string) => {
  const m = /R\$\s*([\d.]+,\d{2})/.exec(s);
  return m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : 0;
};
const iso = (br: string) => {
  const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(br);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
};
const dias = (de: string, ate: string) => Math.round((Date.parse(ate + "T12:00:00Z") - Date.parse(de + "T12:00:00Z")) / 86_400_000);

/** Reconstrói os dados da proposta; null se o PDF não for uma proposta gerada pelo HUB. */
export function dadosDaPropostaPdf(tr: Trecho[]): Partial<DadosProposta> | null {
  const capa = tr.filter((t) => t.pag === 0);
  const iPrep = capa.findIndex((t) => t.t === "PREPARADA PARA");
  if (iPrep < 0 || !capa.some((t) => t.t === "PROPOSTA COMERCIAL")) return null;
  const d: Partial<DadosProposta> = {};

  // capa: cliente (linhas grandes depois de "PREPARADA PARA"), CNPJ e contato, datas
  const nome: string[] = [];
  for (const t of capa.slice(iPrep + 1)) {
    if (t.tam !== 17) break;
    nome.push(t.t);
  }
  d.razao_social = nome.join(" ").trim();
  d.empresa = d.razao_social;
  const sub = capa.find((t) => t.tam === 10 && (t.t.startsWith("CNPJ ") || t.t.startsWith("A/C ")));
  for (const parte of (sub?.t ?? "").split("·").map((s) => s.trim())) {
    if (parte.startsWith("CNPJ ")) d.cnpj = parte.slice(5).trim();
    if (parte.startsWith("A/C ")) d.contato = parte.slice(4).trim();
  }
  const valor = (rot: string) => {
    const r = capa.find((t) => t.t === rot);
    return r ? iso(capa.find((t) => t.tam === 12 && perto(t.x, r.x) && t.y < r.y)?.t ?? "") : "";
  };
  const emitida = valor("EMITIDA EM");
  const valida = valor("VÁLIDA ATÉ");
  d.inicio = valor("INÍCIO PREVISTO");
  if (emitida && valida) d.validade_dias = Math.max(1, dias(emitida, valida));

  // páginas internas na ordem de leitura; seções pelos títulos (19 pt, negrito)
  const dentro = tr.filter((t) => t.pag > 0);
  const titulos = dentro.map((t, i) => ({ i, t })).filter((x) => x.t.tam === 19);
  const secao = (nomeTitulo: string) => {
    const k = titulos.findIndex((x) => x.t.t === nomeTitulo);
    if (k < 0) return [] as Trecho[];
    const fim = titulos[k + 1]?.i ?? dentro.length;
    return dentro.slice(titulos[k].i + 1, fim);
  };

  // serviços: linhas de 10 pt em x = M + 22; quebra de linha = 14,5 pt, item novo = espaço maior ou página nova
  const servicos: string[] = [];
  let anterior: Trecho | null = null;
  for (const t of secao("Serviços incluídos").filter((t) => t.tam === 10 && perto(t.x, M + 22))) {
    const continua = anterior && anterior.pag === t.pag && perto(anterior.y - t.y, 14.5, 0.6);
    if (continua) servicos[servicos.length - 1] += ` ${t.t}`;
    else servicos.push(t.t);
    anterior = t;
  }
  d.servicos = servicos;

  // investimento: tabela rótulo (x M+12) × valor (x M + 34% da largura), mesma linha
  const inv = secao("Condições comerciais");
  const xv = M + LU * 0.34;
  const linha = (rot: string) => {
    const r = inv.find((t) => t.negrito && perto(t.x, M + 12) && t.t === rot);
    return r ? (inv.find((t) => t.pag === r.pag && perto(t.y, r.y) && perto(t.x, xv))?.t ?? "") : null;
  };
  const destaque = inv.find((t) => t.tam === 26);
  const total = reais(destaque?.t ?? "");
  const venc = inv.find((t) => t.t.startsWith("vencimento todo dia"));
  if (venc) d.vencimento_dia = Number(/(\d+)/.exec(venc.t)?.[1] ?? 10);
  const contabil = linha("Assessoria contábil");
  const consult = linha("Planejamento e gestão");
  d.consultoria_ativa = consult !== null;
  if (consult !== null) {
    d.consultoria_valor = reais(consult);
    const det = inv.find((t) => /cerca de (\d+) horas?/.test(t.t));
    d.consultoria_horas = Number(/cerca de (\d+)/.exec(det?.t ?? "")?.[1] ?? 0);
  }
  const dp = linha("Departamento pessoal");
  d.funcionarios_incluidos = dp ? Number(/(\d+)/.exec(dp)?.[1] ?? 0) : 0;
  const adic = linha("Funcionário adicional") ?? linha("Por funcionário");
  d.valor_funcionario_adicional = adic ? reais(adic) : 0;
  const impl = linha("Implantação");
  d.taxa_implantacao = impl ? reais(impl) : 0;
  const parc = inv.find((t) => /^em (\d+) parcelas de/.test(t.t));
  d.parcelas_implantacao = parc ? Number(/^em (\d+)/.exec(parc.t)![1]) : 1;
  // êxito: pelo título da seção "N% sobre o resultado efetivo" (vale também para a proposta só de revisão)
  const tituloExito = titulos.find((x) => /% sobre o resultado efetivo$/.test(x.t.t));
  d.revisao_ativa = !!tituloExito;
  if (tituloExito) d.exito_percentual = Number((/([\d,]+)%/.exec(tituloExito.t.t)?.[1] ?? "15").replace(",", "."));
  d.decimo_terceiro = linha("13º honorário") !== "não cobrado";

  // empresas atendidas: CNPJ (x M+12, 8,5 pt), razão (x M+132), cidade/UF (x M + 66%), honorário à direita
  const empresas: EmpresaProposta[] = [];
  for (const c of inv.filter((t) => t.tam === 8.5 && perto(t.x, M + 12) && /\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|^-$/.test(t.t))) {
    const mesmos = inv.filter((t) => t.pag === c.pag && perto(t.y, c.y) && t.tam === 8.5);
    const razao = mesmos.find((t) => perto(t.x, M + 132))?.t ?? "";
    const local = mesmos.find((t) => perto(t.x, M + LU * 0.66))?.t ?? "";
    const hon = mesmos.find((t) => t.x > M + LU * 0.66 + 5)?.t ?? "";
    const [cidade, uf] = local === "-" ? ["", ""] : local.split("/");
    empresas.push({ cnpj: c.t === "-" ? "" : c.t, razao_social: razao, cidade: cidade ?? "", uf: uf ?? "", honorario_mensal: reais(hon) });
  }
  if (empresas.length) {
    d.honorario_mensal = empresas[0].honorario_mensal;
    d.outras_empresas = empresas.slice(1);
  } else {
    d.outras_empresas = [];
    d.honorario_mensal = contabil !== null ? reais(contabil) : total;
  }

  // observações (bloco com o rótulo OBSERVAÇÕES), prazo dos documentos e meses do êxito
  const iObs = inv.findIndex((t) => t.t === "OBSERVAÇÕES");
  if (iObs >= 0) {
    const obs: string[] = [];
    for (const t of inv.slice(iObs + 1)) {
      if (!(t.tam === 9.5 && perto(t.x, M + 14))) break;
      obs.push(t.t);
    }
    d.observacoes = obs.join(" ");
  } else d.observacoes = "";
  const tudo = dentro.map((t) => t.t).join("\n");
  const prazo = /até o dia (\d+) do mês seguinte/.exec(tudo);
  if (prazo) d.prazo_documentos = Number(prazo[1]);
  const red = /nos (\d+) meses seguintes/.exec(tudo);
  if (red) d.exito_meses_reducao = Number(red[1]);
  const cauda = /em até (\d+)\s+meses\./.exec(tudo.replace(/\n/g, " "));
  if (cauda) d.exito_meses_cauda = Number(cauda[1]);
  return d;
}
