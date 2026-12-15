// Proposta comercial em PDF com layout próprio (14/12/2026, pedido do Edvaldo: "mais profissional e harmônica, com
// quem é a MDC, pontos fortes, cultura e política de trabalho"). Gerado no navegador com pdf-lib.
// Estrutura: capa verde → 01 Quem somos → 02 Diferenciais → 03 Cultura e forma de trabalhar → 04 Escopo →
// 05 Investimento → 06 Próximos passos e de acordo. Os textos institucionais ficam em APRESENTACAO_MDC (proposta.ts).
import { PDFDocument, PDFFont, PDFImage, PDFPage, StandardFonts, rgb } from "pdf-lib";
import type { RGB } from "pdf-lib";
import { formatarDocumento } from "@/lib/documento";
import { brl } from "@/lib/formato/moeda";
import { IDENTIDADE_MDC, linhaResponsavel } from "@/lib/identidade";
import { APRESENTACAO_MDC, dataBr, empresasDaProposta, investimentoMensal, linhasInvestimento, temContabil, validadeAte } from "./proposta";
import type { DadosProposta } from "./proposta";

const cor = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const VERDE = cor("#0B2820");
const VERDE_MEDIO = cor("#16402F");
const DOURADO = cor("#E2C17E");
const DOURADO_ESC = cor("#8A6A2A");
const CREME = cor("#F6F4EE");
const CLARO = cor("#C6D3CC");
const BRANCO = cor("#FFFFFF");
const TEXTO = cor("#1C2420");
const SUAVE = cor("#5D6661");
const BORDA = cor("#E2DDD0");

const W = 595.28;
const H = 841.89;
const M = 56; // margem lateral
const TOPO = H - 92; // primeira linha útil das páginas internas
const BASE = 86; // última linha útil (acima do rodapé)

/** Tira o que a fonte padrão do PDF (WinAnsi) não desenha. */
const limpar = (s: string) => s.replace(/[−‒]/g, "-").replace(/→/g, "->").replace(/[^\x20-\x7E\xA0-\xFF—–…“”‘’•€]/g, "");

export async function gerarPropostaPdf(d: DadosProposta, hoje: string, logoBytes?: Uint8Array | null): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const cliente = (d.razao_social || d.empresa).trim();
  pdf.setTitle(`Proposta comercial — ${cliente}`);
  pdf.setAuthor(IDENTIDADE_MDC.nomeComercial);
  pdf.setCreator("HUB-MDC");
  const f = await pdf.embedFont(StandardFonts.Helvetica);
  const b = await pdf.embedFont(StandardFonts.HelveticaBold);
  let logo: PDFImage | null = null;
  if (logoBytes) logo = await pdf.embedPng(logoBytes).catch(() => pdf.embedJpg(logoBytes).catch(() => null));

  let page!: PDFPage;
  let y = 0;
  const larg = (s: string, size: number, font: PDFFont) => font.widthOfTextAtSize(limpar(s), size);
  const texto = (s: string, x: number, yy: number, size: number, font: PDFFont, c: RGB = TEXTO) =>
    page.drawText(limpar(s), { x, y: yy, size, font, color: c });
  /** Quebra o texto pela largura real. */
  const quebrar = (s: string, size: number, font: PDFFont, largura: number) => {
    const linhas: string[] = [];
    for (const par of s.split("\n")) {
      let atual = "";
      for (const p of par.split(/\s+/).filter(Boolean)) {
        const teste = atual ? `${atual} ${p}` : p;
        if (atual && larg(teste, size, font) > largura) {
          linhas.push(atual);
          atual = p;
        } else atual = teste;
      }
      linhas.push(atual);
    }
    return linhas;
  };
  /** Desenha um parágrafo a partir de y (topo) e devolve a altura usada. */
  const paragrafo = (s: string, x: number, topo: number, largura: number, o: { size?: number; font?: PDFFont; cor?: RGB; lh?: number } = {}) => {
    const size = o.size ?? 10;
    const lh = o.lh ?? size * 1.5;
    const linhas = quebrar(s, size, o.font ?? f, largura);
    linhas.forEach((l, k) => texto(l, x, topo - size - k * lh, size, o.font ?? f, o.cor ?? TEXTO));
    return linhas.length * lh;
  };
  const alturaParagrafo = (s: string, largura: number, size = 10, font = f, lh = size * 1.5) => quebrar(s, size, font, largura).length * lh;

  const marca = (x: number, yy: number, alt: number, claro: boolean) => {
    if (logo) {
      const esc = alt / logo.height;
      page.drawImage(logo, { x, y: yy, width: logo.width * esc, height: alt });
      return logo.width * esc;
    }
    texto("MDC", x, yy + alt * 0.2, alt * 0.7, b, DOURADO);
    texto("Assessoria Contábil", x + larg("MDC", alt * 0.7, b) + 6, yy + alt * 0.28, alt * 0.3, f, claro ? CLARO : SUAVE);
    return larg("MDC", alt * 0.7, b) + 6 + larg("Assessoria Contábil", alt * 0.3, f);
  };

  // ------------------------------------------------------------------------------------------ capa
  page = pdf.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: VERDE });
  // faixa lateral mais clara e filete dourado: dão ritmo à capa sem poluir
  page.drawRectangle({ x: W - 150, y: 0, width: 150, height: H, color: VERDE_MEDIO });
  page.drawRectangle({ x: W - 150, y: 0, width: 2, height: H, color: DOURADO });
  marca(M, H - 120, 58, true);

  let yc = H - 300;
  texto("PROPOSTA COMERCIAL", M, yc, 10, b, DOURADO);
  yc -= 18;
  for (const l of quebrar(IDENTIDADE_MDC.areas, 28, b, W - 150 - M - 40)) {
    yc -= 34;
    texto(l, M, yc, 28, b, BRANCO);
  }
  yc -= 22;
  page.drawRectangle({ x: M, y: yc, width: 56, height: 3, color: DOURADO });
  yc -= 40;
  texto("PREPARADA PARA", M, yc, 8.5, b, DOURADO);
  yc -= 8;
  for (const l of quebrar(cliente, 17, b, W - 150 - M - 40)) {
    yc -= 22;
    texto(l, M, yc, 17, b, BRANCO);
  }
  const sub = [d.cnpj.trim() && `CNPJ ${d.cnpj.trim()}`, d.contato.trim() && `A/C ${d.contato.trim()}`].filter(Boolean).join("   ·   ");
  if (sub) {
    yc -= 20;
    texto(sub, M, yc, 10, f, CLARO);
  }
  const outras = d.outras_empresas.length;
  if (outras) {
    yc -= 18;
    texto(`e mais ${outras} ${outras === 1 ? "empresa do grupo" : "empresas do grupo"} (relacionadas em Investimento)`, M, yc, 10, b, DOURADO);
  }

  // datas da proposta, em três colunas, na base da capa
  const colunas: [string, string][] = [
    ["EMITIDA EM", dataBr(hoje)],
    ["VÁLIDA ATÉ", dataBr(validadeAte(d, hoje))],
    ["INÍCIO PREVISTO", dataBr(d.inicio)],
  ];
  const yd = 170;
  page.drawRectangle({ x: M, y: yd + 44, width: W - 150 - M - 40, height: 0.6, color: DOURADO });
  colunas.forEach(([rot, val], k) => {
    const x = M + k * 128;
    texto(rot, x, yd + 22, 7.5, b, DOURADO);
    texto(val, x, yd + 4, 12, b, BRANCO);
  });
  texto(`${IDENTIDADE_MDC.razaoSocial}  ·  CNPJ ${IDENTIDADE_MDC.cnpj}`, M, 74, 8, f, CLARO);
  texto(`${IDENTIDADE_MDC.cidadeUf}  ·  ${IDENTIDADE_MDC.telefone}  ·  ${IDENTIDADE_MDC.site}  ·  ${IDENTIDADE_MDC.instagram}`, M, 60, 8, f, CLARO);

  // ------------------------------------------------------------------------------------------ páginas internas
  const novaPagina = () => {
    page = pdf.addPage([W, H]);
    page.drawRectangle({ x: 0, y: H - 50, width: W, height: 50, color: VERDE });
    page.drawRectangle({ x: 0, y: H - 52.5, width: W, height: 2.5, color: DOURADO });
    marca(M - 4, H - 41, 30, true);
    const cab = `Proposta comercial  ·  ${cliente}`;
    const cabCurto = larg(cab, 8, f) > 300 ? `Proposta comercial  ·  ${cliente.slice(0, 40)}…` : cab;
    texto(cabCurto, W - M - larg(cabCurto, 8, f), H - 30, 8, f, CLARO);
    y = TOPO;
  };
  const garantir = (h: number) => {
    if (y - h < BASE) novaPagina();
  };
  let secao = 0;
  // o título só começa se couber junto com o começo do bloco seguinte (nada de título sozinho no pé da página)
  const titulo = (rotulo: string, t: string, depois = 14) => {
    garantir(170);
    secao += 1;
    const num = String(secao).padStart(2, "0");
    texto(num, M, y - 9, 9, b, DOURADO_ESC);
    texto(rotulo.toUpperCase(), M + 20, y - 9, 8, b, DOURADO_ESC);
    y -= 32;
    texto(t, M, y, 19, b, VERDE);
    y -= 12;
    page.drawRectangle({ x: M, y, width: 40, height: 2.5, color: DOURADO });
    y -= depois + 6;
  };
  const LU = W - 2 * M; // largura útil

  // 01 Quem somos
  novaPagina();
  titulo("Quem somos", `A ${IDENTIDADE_MDC.nomeComercial}`);
  for (const p of APRESENTACAO_MDC.quemSomos) {
    y -= paragrafo(p, M, y, LU, { size: 10.5, lh: 16 }) + 8;
  }
  // áreas de atuação: quatro blocos lado a lado
  y -= 6;
  const areas = APRESENTACAO_MDC.areas;
  const gap = 10;
  const la = (LU - gap * (areas.length - 1)) / areas.length;
  const altArea = Math.max(...areas.map((a) => alturaParagrafo(a.texto, la - 20, 8.5, f, 12))) + 44;
  garantir(altArea);
  areas.forEach((a, k) => {
    const x = M + k * (la + gap);
    page.drawRectangle({ x, y: y - altArea, width: la, height: altArea, color: CREME });
    page.drawRectangle({ x, y: y - 3, width: la, height: 3, color: DOURADO });
    texto(a.titulo, x + 10, y - 22, 9.5, b, VERDE);
    paragrafo(a.texto, x + 10, y - 30, la - 20, { size: 8.5, lh: 12, cor: SUAVE });
  });
  y -= altArea + 26;

  // 02 Diferenciais: cartões em duas colunas
  titulo("Nossos diferenciais", "Por que a MDC");
  const lc = (LU - 14) / 2;
  const dif = APRESENTACAO_MDC.diferenciais;
  for (let k = 0; k < dif.length; k += 2) {
    const par = dif.slice(k, k + 2);
    const alt = Math.max(...par.map((c) => alturaParagrafo(c.texto, lc - 50, 9, f, 13.5))) + 42;
    garantir(alt + 10);
    par.forEach((c, j) => {
      const x = M + j * (lc + 14);
      page.drawRectangle({ x, y: y - alt, width: lc, height: alt, borderColor: BORDA, borderWidth: 0.8, color: BRANCO });
      page.drawRectangle({ x, y: y - alt, width: 3, height: alt, color: DOURADO });
      texto(String(k + j + 1).padStart(2, "0"), x + 14, y - 26, 16, b, DOURADO);
      texto(c.titulo, x + 44, y - 22, 10.5, b, VERDE);
      paragrafo(c.texto, x + 44, y - 30, lc - 56, { size: 9, lh: 13.5, cor: SUAVE });
    });
    y -= alt + 10;
  }
  y -= 16;

  // 03 Tecnologia: BI e Portal do Cliente em dois painéis lado a lado
  titulo("Tecnologia a seu favor", "BI de Gestão e Portal do Cliente");
  const lt = (LU - 14) / 2;
  const tec = APRESENTACAO_MDC.tecnologia;
  const altItens = (itens: string[]) => itens.reduce((a, it) => a + alturaParagrafo(it, lt - 44, 9, f, 13) + 4, 0);
  const altTec = Math.max(...tec.map((t) => 52 + alturaParagrafo(t.texto, lt - 32, 9, f, 13.5) + 12 + altItens(t.itens))) + 8;
  garantir(altTec);
  tec.forEach((t, j) => {
    const x = M + j * (lt + 14);
    page.drawRectangle({ x, y: y - altTec, width: lt, height: altTec, color: CREME });
    page.drawRectangle({ x, y: y - 40, width: lt, height: 40, color: VERDE });
    page.drawRectangle({ x, y: y - 42.5, width: lt, height: 2.5, color: DOURADO });
    texto(t.titulo, x + 16, y - 25, 12.5, b, BRANCO);
    let yy = y - 54;
    yy -= paragrafo(t.texto, x + 16, yy, lt - 32, { size: 9, lh: 13.5, cor: SUAVE }) + 12;
    for (const it of t.itens) {
      page.drawRectangle({ x: x + 16, y: yy - 9, width: 7, height: 7, color: DOURADO });
      yy -= paragrafo(it, x + 30, yy + 1, lt - 44, { size: 9, lh: 13 }) + 4;
    }
  });
  y -= altTec + 26;

  // 04 Experiência: três cartões numa linha
  titulo("Experiência", "Onde também atuamos");
  const lx = (LU - 20) / 3;
  const exp = APRESENTACAO_MDC.experiencia;
  const altExp = Math.max(...exp.map((c) => alturaParagrafo(c.texto, lx - 28, 9, f, 13.5) + alturaParagrafo(c.titulo, lx - 28, 10.5, b, 13) + 34));
  garantir(altExp);
  exp.forEach((c, j) => {
    const x = M + j * (lx + 10);
    page.drawRectangle({ x, y: y - altExp, width: lx, height: altExp, borderColor: BORDA, borderWidth: 0.8, color: BRANCO });
    page.drawRectangle({ x, y: y - 3, width: lx, height: 3, color: DOURADO });
    const ht = paragrafo(c.titulo, x + 14, y - 12, lx - 28, { size: 10.5, font: b, cor: VERDE, lh: 13 });
    paragrafo(c.texto, x + 14, y - 18 - ht, lx - 28, { size: 9, lh: 13.5, cor: SUAVE });
  });
  y -= altExp + 26;

  // 05 Cultura e forma de trabalhar
  titulo("Cultura e política de trabalho", "Como trabalhamos");
  for (const c of APRESENTACAO_MDC.cultura) {
    const alt = alturaParagrafo(c.texto, LU - 22, 9.5, f, 14) + 22;
    garantir(alt + 6);
    page.drawRectangle({ x: M, y: y - alt + 4, width: 2.5, height: alt - 6, color: DOURADO });
    texto(c.titulo, M + 14, y - 11, 10.5, b, VERDE);
    paragrafo(c.texto, M + 14, y - 17, LU - 22, { size: 9.5, lh: 14, cor: TEXTO });
    y -= alt + 6;
  }
  // combinados do dia a dia (política de trabalho)
  y -= 8;
  const combinados = APRESENTACAO_MDC.combinados(d);
  const altComb = combinados.length * 17 + 40;
  garantir(altComb);
  page.drawRectangle({ x: M, y: y - altComb, width: LU, height: altComb, color: CREME });
  texto("NOSSOS COMBINADOS NO DIA A DIA", M + 16, y - 22, 8, b, DOURADO_ESC);
  combinados.forEach((c, k) => {
    const yy = y - 42 - k * 17;
    page.drawCircle({ x: M + 20, y: yy + 3, size: 2.2, color: DOURADO_ESC });
    texto(c, M + 30, yy, 9.5, f, TEXTO);
  });
  y -= altComb + 26;

  // 04 Escopo (proposta só de serviço adicional, sem assessoria contábil, não tem esta seção)
  const servicos = temContabil(d) ? d.servicos.filter((s) => s.trim()) : [];
  if (servicos.length) titulo("Escopo", "Serviços incluídos");
  for (const s of servicos) {
    const alt = alturaParagrafo(s, LU - 30, 10, f, 14.5);
    garantir(alt + 8);
    // marca de "incluído": quadrado dourado com traço verde (a fonte padrão não tem o símbolo de check)
    page.drawRectangle({ x: M, y: y - 12, width: 11, height: 11, color: DOURADO });
    page.drawLine({ start: { x: M + 2.5, y: y - 6.5 }, end: { x: M + 4.8, y: y - 9.2 }, thickness: 1.4, color: VERDE });
    page.drawLine({ start: { x: M + 4.8, y: y - 9.2 }, end: { x: M + 8.8, y: y - 3.4 }, thickness: 1.4, color: VERDE });
    paragrafo(s, M + 22, y + 1.5, LU - 30, { size: 10, lh: 14.5 });
    y -= alt + 5;
  }
  if (servicos.length) y -= 20;

  // Serviços adicionais (consultoria e revisão tributária), em colunas com faixa verde no topo
  const blocoColunas = (nome: string, resumo: string, cols: { titulo: string; itens: string[] }[]) => {
    const n = cols.length;
    const lcol = (LU - 10 * (n - 1)) / n;
    const altCol = (c: { titulo: string; itens: string[] }) =>
      alturaParagrafo(c.titulo, lcol - 24, 9.5, b, 12.5) + c.itens.reduce((a, it) => a + alturaParagrafo(it, lcol - 34, 8.5, f, 12) + 5, 0) + 26;
    const alt = Math.max(...cols.map(altCol));
    const altResumo = alturaParagrafo(resumo, LU - 32, 9, f, 13.5);
    garantir(34 + altResumo + 14 + alt);
    page.drawRectangle({ x: M, y: y - 30, width: LU, height: 30, color: VERDE });
    page.drawRectangle({ x: M, y: y - 32, width: LU, height: 2, color: DOURADO });
    texto(nome, M + 16, y - 19.5, 11.5, b, BRANCO);
    y -= 44;
    y -= paragrafo(resumo, M + 16, y, LU - 32, { size: 9, lh: 13.5, cor: SUAVE }) + 10;
    cols.forEach((c, k) => {
      const x = M + k * (lcol + 10);
      page.drawRectangle({ x, y: y - alt, width: lcol, height: alt, color: CREME });
      page.drawRectangle({ x, y: y - 2.5, width: lcol, height: 2.5, color: DOURADO });
      let yy = y - 10;
      yy -= paragrafo(c.titulo, x + 12, yy, lcol - 24, { size: 9.5, font: b, cor: VERDE, lh: 12.5 }) + 6;
      for (const it of c.itens) {
        page.drawCircle({ x: x + 15, y: yy - 6, size: 1.8, color: DOURADO_ESC });
        yy -= paragrafo(it, x + 22, yy, lcol - 34, { size: 8.5, lh: 12 }) + 5;
      }
    });
    y -= alt + 22;
  };
  if (d.consultoria_ativa || d.revisao_ativa) {
    garantir(70 + 330); // o título vai junto com o primeiro bloco (cabe inteiro numa página)
    titulo("Serviços adicionais", "Planejamento, gestão e revisão");
    if (d.consultoria_ativa)
      blocoColunas(
        "Planejamento fiscal, contábil e gestão da empresa",
        "Consultoria mensal para decidir com antecedência: regime e créditos, contabilidade que mostra o resultado de cada unidade e gestão com orçamento, indicadores e plano de ação.",
        APRESENTACAO_MDC.consultoria,
      );
    if (d.revisao_ativa)
      blocoColunas(
        "Revisão tributária e auditoria",
        "Primeiro conferimos se está tudo em dia; depois revisamos os últimos 5 anos em busca de pagamentos a maior e créditos não aproveitados. A remuneração é só sobre o resultado.",
        APRESENTACAO_MDC.revisao,
      );
  }

  // 05 Investimento: valor em destaque + tabela
  const linhas = linhasInvestimento(d);
  // colunas da tabela: rótulo | valor | detalhe
  const XV = M + LU * 0.34;
  const XD = M + LU * 0.6;
  const LD = LU * 0.38;
  const altTab = linhas.reduce((a, l) => a + Math.max(26, alturaParagrafo(l.detalhe, LD, 8.5, f, 12) + 14), 0);
  garantir(70 + 100 + altTab);
  titulo("Investimento", "Condições comerciais");
  page.drawRectangle({ x: M, y: y - 86, width: LU, height: 86, color: VERDE });
  page.drawRectangle({ x: M, y: y - 86, width: 4, height: 86, color: DOURADO });
  texto(linhas[0].rotulo.toUpperCase(), M + 22, y - 24, 8, b, DOURADO);
  texto(linhas[0].valor, M + 22, y - 54, 26, b, BRANCO);
  const soExito = !(investimentoMensal(d) > 0);
  const ext = quebrar(linhas[0].detalhe.split(";")[0], 8.5, f, LU * 0.6)[0];
  texto(soExito ? ext : `(${ext})`, M + 22, y - 72, 8.5, f, CLARO);
  const venc = soExito ? [] : [`vencimento todo dia ${d.vencimento_dia}`, "reajuste anual pelo IPCA (IBGE)"];
  venc.forEach((v, k) => texto(v, W - M - 20 - larg(v, 9, f), y - 46 - k * 14, 9, f, CLARO));
  y -= 98;
  // vários CNPJs: tabela das empresas atendidas, com o honorário de cada uma
  if (outras) {
    const emp = empresasDaProposta(d);
    const XC = M + 12;
    const XR = M + 132;
    const XL = M + LU * 0.66;
    garantir(30 + emp.length * 22);
    texto("EMPRESAS ATENDIDAS", M, y - 10, 8, b, DOURADO_ESC);
    y -= 20;
    page.drawRectangle({ x: M, y: y - 20, width: LU, height: 20, color: VERDE });
    texto("CNPJ", XC, y - 13.5, 7.5, b, DOURADO);
    texto("RAZÃO SOCIAL", XR, y - 13.5, 7.5, b, DOURADO);
    texto("CIDADE/UF", XL, y - 13.5, 7.5, b, DOURADO);
    const hon = "HONORÁRIO";
    texto(hon, W - M - 12 - larg(hon, 7.5, b), y - 13.5, 7.5, b, DOURADO);
    y -= 20;
    emp.forEach((e, k) => {
      garantir(22);
      if (k % 2 === 1) page.drawRectangle({ x: M, y: y - 22, width: LU, height: 22, color: CREME });
      texto(formatarDocumento(e.cnpj) || "-", XC, y - 14.5, 8.5, f, TEXTO);
      texto(quebrar(e.razao_social.toUpperCase(), 8.5, b, XL - XR - 10)[0] ?? "", XR, y - 14.5, 8.5, b, VERDE);
      texto([e.cidade, e.uf].filter(Boolean).join("/") || "-", XL, y - 14.5, 8.5, f, SUAVE);
      const v = e.honorario_mensal > 0 ? brl(e.honorario_mensal) : temContabil(d) ? "incluído" : "—";
      texto(v, W - M - 12 - larg(v, 8.5, b), y - 14.5, 8.5, b, TEXTO);
      y -= 22;
    });
    page.drawRectangle({ x: M, y, width: LU, height: 0.8, color: BORDA });
    y -= 18;
  }
  linhas.slice(1).forEach((l, k) => {
    const alt = Math.max(26, alturaParagrafo(l.detalhe, LD, 8.5, f, 12) + 14);
    if (k % 2 === 0) page.drawRectangle({ x: M, y: y - alt, width: LU, height: alt, color: CREME });
    texto(l.rotulo, M + 12, y - 17, 9.5, b, VERDE);
    texto(l.valor, XV, y - 17, 9.5, b, TEXTO);
    paragrafo(l.detalhe, XD, y - 7, LD, { size: 8.5, lh: 12, cor: SUAVE });
    y -= alt;
  });
  page.drawRectangle({ x: M, y, width: LU, height: 0.8, color: BORDA });
  y -= 14;
  if (d.observacoes.trim()) {
    const alt = alturaParagrafo(d.observacoes.trim(), LU - 28, 9.5, f, 14) + 34;
    garantir(alt);
    page.drawRectangle({ x: M, y: y - alt, width: LU, height: alt, borderColor: BORDA, borderWidth: 0.8 });
    texto("OBSERVAÇÕES", M + 14, y - 18, 8, b, DOURADO_ESC);
    paragrafo(d.observacoes.trim(), M + 14, y - 24, LU - 28, { size: 9.5, lh: 14 });
    y -= alt + 10;
  }
  y -= 16;

  // Honorários de êxito (revisão tributária): o que gera e o que não gera cobrança
  if (d.revisao_ativa) {
    const ex = APRESENTACAO_MDC.exito(d);
    const lcol = (LU - 12) / 2;
    const altLista = (l: string[]) => l.reduce((a, it) => a + alturaParagrafo(it, lcol - 34, 8.5, f, 12) + 5, 0) + 36;
    const altEx = Math.max(altLista(ex.gera), altLista(ex.naoGera));
    const altNotas = ex.notas.reduce((a, n) => a + alturaParagrafo(n, LU - 16, 8.5, f, 12) + 6, 0);
    garantir(70 + altEx + altNotas + 30);
    titulo("Honorários de êxito", `${String(d.exito_percentual).replace(".", ",")}% sobre o resultado efetivo`);
    const coluna = (x: number, cab: string, itens: string[], corCab: RGB, sinal: "+" | "-") => {
      page.drawRectangle({ x, y: y - altEx, width: lcol, height: altEx, borderColor: BORDA, borderWidth: 0.8, color: BRANCO });
      page.drawRectangle({ x, y: y - 24, width: lcol, height: 24, color: corCab });
      texto(cab, x + 12, y - 16, 8.5, b, BRANCO);
      let yy = y - 34;
      for (const it of itens) {
        texto(sinal, x + 12, yy - 9, 10, b, sinal === "+" ? DOURADO_ESC : SUAVE);
        yy -= paragrafo(it, x + 22, yy, lcol - 34, { size: 8.5, lh: 12 }) + 5;
      }
    };
    coluna(M, "GERA HONORÁRIO", ex.gera, VERDE, "+");
    coluna(M + lcol + 12, "NÃO GERA HONORÁRIO", ex.naoGera, SUAVE, "-");
    y -= altEx + 12;
    for (const n of ex.notas) y -= paragrafo(n, M + 8, y, LU - 16, { size: 8.5, lh: 12, cor: SUAVE }) + 6;
    y -= 20;
  }

  // 06 Próximos passos (linha do tempo) + de acordo
  const passos = APRESENTACAO_MDC.passos(d);
  const altPassos = 110;
  const altAceite = 120;
  garantir(70 + altPassos + altAceite);
  titulo("Próximos passos", "Como começamos");
  const lp = LU / passos.length;
  page.drawRectangle({ x: M + lp / 2, y: y - 15, width: LU - lp, height: 1.2, color: DOURADO });
  passos.forEach((p, k) => {
    const cx = M + lp * k + lp / 2;
    page.drawCircle({ x: cx, y: y - 15, size: 14, color: VERDE, borderColor: DOURADO, borderWidth: 1.5 });
    const n = String(k + 1);
    texto(n, cx - larg(n, 11, b) / 2, y - 19, 11, b, DOURADO);
    const lt = quebrar(p.titulo, 10, b, lp - 16);
    lt.forEach((l, j) => texto(l, cx - larg(l, 10, b) / 2, y - 48 - j * 13, 10, b, VERDE));
    quebrar(p.texto, 8.5, f, lp - 20).forEach((l, j) => texto(l, cx - larg(l, 8.5, f) / 2, y - 50 - lt.length * 13 - j * 12, 8.5, f, SUAVE));
  });
  y -= altPassos;
  const local = `${IDENTIDADE_MDC.cidadeUf}, ${dataBr(hoje)}.`;
  texto(local, M, y, 9.5, f, SUAVE);
  y -= 58;
  const meia = (LU - 40) / 2;
  const assinatura = (x: number, rot: string, nome: string, linhasSub: string[]) => {
    page.drawLine({ start: { x, y }, end: { x: x + meia, y }, thickness: 0.8, color: TEXTO });
    texto(rot, x, y - 12, 7.5, b, DOURADO_ESC);
    quebrar(nome, 9, b, meia)
      .slice(0, 2)
      .forEach((l, k) => texto(l, x, y - 25 - k * 11, 9, b, TEXTO));
    linhasSub.filter(Boolean).forEach((l, k) => texto(l, x, y - 48 - k * 11, 8, f, SUAVE));
  };
  assinatura(M, "DE ACORDO DO CLIENTE", cliente.toUpperCase(), [
    d.cnpj.trim() && `CNPJ ${d.cnpj.trim()}`,
    d.contato.trim(),
    outras ? "por si e pelas empresas relacionadas nesta proposta" : "",
  ]);
  assinatura(M + meia + 40, "MDC ASSESSORIA", IDENTIDADE_MDC.razaoSocial.toUpperCase(), [
    `CNPJ ${IDENTIDADE_MDC.cnpj}`,
    `${IDENTIDADE_MDC.responsavelTecnico.nome} · CRC ${IDENTIDADE_MDC.responsavelTecnico.crc}`,
  ]);

  // rodapé das páginas internas (a capa tem o seu)
  const paginas = pdf.getPages();
  paginas.slice(1).forEach((p, k) => {
    page = p;
    p.drawRectangle({ x: M, y: 58, width: W - 2 * M, height: 0.8, color: DOURADO });
    texto(IDENTIDADE_MDC.razaoSocial, M, 44, 7.2, b, VERDE);
    texto(`  ·  CNPJ ${IDENTIDADE_MDC.cnpj}  ·  ${IDENTIDADE_MDC.cidadeUf}  ·  ${IDENTIDADE_MDC.site}`, M + larg(IDENTIDADE_MDC.razaoSocial, 7.2, b), 44, 7.2, f, SUAVE);
    texto(`Responsável técnico: ${linhaResponsavel("  ·  ")}`, M, 32, 7.2, f, SUAVE);
    const pg = `${k + 2} / ${paginas.length}`;
    texto(pg, W - M - larg(pg, 8, b), 44, 8, b, DOURADO_ESC);
  });
  return pdf.save();
}
