// Leitura do balancete em PDF (Domínio e relatórios parecidos): monta a mesma matriz de células que o Excel dá,
// para o `lerBalancete` seguir igual. Usa a posição de cada texto na página: a linha de títulos diz onde fica
// cada coluna, os valores são alinhados à direita e descrições quebradas em duas linhas são juntadas.
import { sem } from "./leitura";

/** Um pedaço de texto da página, com a posição (x da esquerda, y da linha de base) e o tamanho da letra. */
export interface TrechoPdf {
  texto: string;
  x: number;
  y: number;
  largura: number;
  fonte: number;
  pagina: number;
}

type Coluna = "codigo" | "classificacao" | "descricao" | "saldo_anterior" | "debitos" | "creditos" | "saldo_atual";
const VALORES: Coluna[] = ["saldo_anterior", "debitos", "creditos", "saldo_atual"];
const TITULOS: Record<Coluna, string> = {
  codigo: "Código",
  classificacao: "Classificação",
  descricao: "Descrição da conta",
  saldo_anterior: "Saldo Anterior",
  debitos: "Débitos",
  creditos: "Créditos",
  saldo_atual: "Saldo Atual",
};
// como cada título aparece no PDF (já sem acento e em maiúsculas)
const BUSCA: [Coluna, RegExp][] = [
  ["classificacao", /CLASSIFICACAO|CLASSIFIC\w*/],
  ["descricao", /DESCRICAO DA CONTA|DESCRICAO|NOME DA CONTA CONTABIL|NOME DA CONTA/],
  ["saldo_anterior", /SALDO ANTERIOR|SALDO INICIAL/],
  ["debitos", /DEBITOS?/],
  ["creditos", /CREDITOS?/],
  ["saldo_atual", /SALDO ATUAL|SALDO FINAL/],
];
const VALOR = /^\(?-?[\d.]*\d,\d{2}\)?\s*[DC]?$/i;
const NUMERO = /^\d[\d.-]*$/;

interface Faixa {
  ini: number;
  fim: number;
}
interface Linha {
  y: number;
  trechos: TrechoPdf[];
}
interface Conta {
  codigo: string;
  classificacao: string;
  descricao: string;
  valores: Partial<Record<Coluna, string>>;
  xDescricao: number | null;
  y: number;
  pagina: number;
}

/** Extrai os trechos de texto do PDF (pdf.js pelo pacote unpdf, que roda no navegador sem configurar worker). */
export async function trechosDoPdf(bytes: Uint8Array): Promise<TrechoPdf[]> {
  const { getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  const saida: TrechoPdf[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const pag = await pdf.getPage(p);
    const conteudo = await pag.getTextContent();
    for (const it of conteudo.items) {
      if (!("str" in it)) continue;
      // caractere de controle (glifo sem letra no meio da palavra) vira trecho vazio: segura o espaço certo
      const controle = /[\u0000-\u001f]/.test(it.str);
      const texto = it.str.replace(/[\u0000-\u001f]/g, "");
      if (!texto.trim() && !controle) continue;
      saida.push({
        texto,
        x: it.transform[4],
        y: it.transform[5],
        largura: it.width,
        fonte: Math.abs(it.transform[0]) || it.height,
        pagina: p,
      });
    }
  }
  return saida;
}

/** "11 1.1.2.01" num trecho só (código e classificação colados): divide pela posição das letras. */
function separarNumeros(t: TrechoPdf): TrechoPdf[] {
  const s = t.texto.trim();
  if (!/^\d+(\s+\d[\d.-]*)+$/.test(s)) return [t];
  const porLetra = t.largura / Math.max(1, t.texto.length);
  const partes: TrechoPdf[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t.texto))) partes.push({ ...t, texto: m[0], x: t.x + m.index * porLetra, largura: m[0].length * porLetra });
  return partes;
}

/** Agrupa os trechos de uma página em linhas (mesmo y, com folga), de cima para baixo e da esquerda para a direita. */
function emLinhas(trechos: TrechoPdf[], folga: number): Linha[] {
  const ord = [...trechos].sort((a, b) => b.y - a.y || a.x - b.x);
  const linhas: Linha[] = [];
  for (const t of ord) {
    const ult = linhas[linhas.length - 1];
    if (ult && Math.abs(ult.y - t.y) <= folga) ult.trechos.push(t);
    else linhas.push({ y: t.y, trechos: [t] });
  }
  for (const l of linhas) l.trechos.sort((a, b) => a.x - b.x);
  return linhas;
}

/** Junta os trechos de uma linha: colados sem espaço, perto com um espaço, longe com dois (separa os campos). */
function juntar(trechos: TrechoPdf[]): string {
  let s = "";
  let fim: number | null = null;
  for (const t of trechos) {
    if (fim !== null) {
      const vao = t.x - fim;
      s += vao > t.fonte * 1.5 ? "  " : vao > t.fonte * 0.15 ? " " : "";
    }
    s += t.texto;
    fim = t.x + t.largura;
  }
  return s.replace(/\s+$/, "");
}

/** A linha de títulos das colunas: onde começa e termina cada coluna (título dividido pela posição das letras). */
function lerTitulos(linha: Linha): Partial<Record<Coluna, Faixa>> | null {
  const cols: Partial<Record<Coluna, Faixa>> = {};
  for (const t of linha.trechos) {
    const s = sem(t.texto);
    if (!s) continue;
    if (/^(CODIGO|COD\.?|CONTA|REDUZIDO)$/.test(s) && !cols.codigo) {
      cols.codigo = { ini: t.x, fim: t.x + t.largura };
      continue;
    }
    // balancete salvo do Excel: CODIGO | CONTA | NOME → CONTA é a classificação e NOME a descrição
    if (s === "CONTA" && cols.codigo && !cols.classificacao) {
      cols.classificacao = { ini: t.x, fim: t.x + t.largura };
      continue;
    }
    if (s === "NOME" && !cols.descricao) {
      cols.descricao = { ini: t.x, fim: t.x + t.largura };
      continue;
    }
    const porLetra = t.largura / Math.max(1, t.texto.length);
    for (const [col, re] of BUSCA) {
      if (cols[col]) continue;
      const m = re.exec(s);
      if (m) cols[col] = { ini: t.x + m.index * porLetra, fim: t.x + (m.index + m[0].length) * porLetra };
    }
  }
  if (!cols.saldo_atual || !(cols.codigo || cols.classificacao || cols.descricao)) return null;
  return cols;
}

/** Tamanho mais comum da letra dos valores (o corpo do relatório). */
function fonteDoCorpo(trechos: TrechoPdf[]): number {
  const conta = new Map<number, number>();
  for (const t of trechos)
    if (VALOR.test(t.texto.trim())) {
      const k = Math.round(t.fonte * 10) / 10;
      conta.set(k, (conta.get(k) ?? 0) + 1);
    }
  let melhor = 0,
    vezes = 0;
  for (const [k, v] of conta) if (v > vezes) [melhor, vezes] = [k, v];
  return melhor || 7;
}

/** Monta a hierarquia pelo recuo da descrição quando o PDF não traz a classificação (1, 1.1, 1.1.1…). */
function classificarPeloRecuo(contas: Conta[]): void {
  const pilha: { x: number; clas: string; filhos: number }[] = [];
  let raizes = 0;
  for (const c of contas) {
    if (c.xDescricao === null) continue;
    while (pilha.length && pilha[pilha.length - 1].x >= c.xDescricao - 1.5) pilha.pop();
    const pai = pilha[pilha.length - 1];
    const clas = pai ? `${pai.clas}.${++pai.filhos}` : String(++raizes);
    c.classificacao = clas;
    pilha.push({ x: c.xDescricao, clas, filhos: 0 });
  }
}

/**
 * Converte os trechos do PDF na matriz que o `lerBalancete` lê: linhas do cabeçalho do relatório, a linha de títulos
 * e uma linha por conta (código, classificação, descrição e os quatro valores com D/C como vieram).
 */
export function matrizDoBalancetePdf(trechos: TrechoPdf[]): { matriz: string[][]; avisos: string[] } {
  if (!trechos.length)
    throw new Error("O PDF não tem texto para ler (parece digitalizado ou é uma imagem). Use o PDF gerado pelo Domínio ou o Excel.");
  const avisos: string[] = [];
  const corpo = fonteDoCorpo(trechos);
  const folga = Math.max(1.2, corpo * 0.35);
  const paginas = [...new Set(trechos.map((t) => t.pagina))].sort((a, b) => a - b);

  const cabecalho: string[][] = [];
  let cols: Partial<Record<Coluna, Faixa>> | null = null;
  const contas: Conta[] = [];

  for (const p of paginas) {
    const linhas = emLinhas(
      trechos.filter((t) => t.pagina === p),
      folga,
    );
    let ini = 0;
    const iTit = linhas.findIndex((l) => lerTitulos(l));
    if (iTit >= 0) {
      // cada bloco do cabeçalho numa linha própria (Empresa, CNPJ, Período…), senão o nome pega o texto ao lado
      if (!cols)
        for (const l of linhas.slice(0, iTit)) {
          const partes = juntar(l.trechos)
            .split(/\s{2,}/)
            .map((x) => x.trim())
            .filter(Boolean);
          // "Empresa:" e o nome ficam juntos
          for (let i = 0; i < partes.length; i++)
            cabecalho.push([partes[i].endsWith(":") && partes[i + 1] ? `${partes[i]} ${partes[++i]}` : partes[i]]);
        }
      cols = lerTitulos(linhas[iTit]);
      ini = iTit + 1;
    }
    if (!cols) continue;
    const c = cols;
    const valores = VALORES.filter((k) => c[k]);
    const xValores = Math.min(...valores.map((k) => c[k]!.ini));
    const limDescricao = c.descricao?.ini ?? xValores;
    const limClassif = c.classificacao?.ini ?? limDescricao;
    let anterior: Conta | null = null;

    for (const l of linhas.slice(ini)) {
      // letra bem maior que o corpo = título de grupo repetido pelo Domínio (marcador), não é conta
      const ts = l.trechos.filter((t) => t.fonte <= corpo * 1.2).flatMap(separarNumeros);
      if (!ts.some((t) => t.texto.trim())) continue;
      if (!ts.length) continue;
      const conta: Conta = {
        codigo: "",
        classificacao: "",
        descricao: "",
        valores: {},
        xDescricao: null,
        y: l.y,
        pagina: p,
      };
      const texto: TrechoPdf[] = [];
      for (const t of ts) {
        const s = t.texto.trim();
        if (VALOR.test(s) && t.x + t.largura > xValores - 4) {
          const dir = t.x + t.largura;
          const col = valores.reduce((a, b) => (Math.abs(c[a]!.fim - dir) <= Math.abs(c[b]!.fim - dir) ? a : b));
          conta.valores[col] = s.replace(/\s+/g, "");
        } else if (/^[DC]$/i.test(s) && texto.length === 0 && Object.keys(conta.valores).length) {
          // natureza solta logo depois do número
          const ult = VALORES.filter((k) => conta.valores[k]).pop()!;
          conta.valores[ult] += s.toUpperCase();
        } else if (
          c.codigo &&
          !conta.codigo &&
          !conta.classificacao &&
          !texto.length &&
          /^\d+$/.test(s) &&
          t.x + t.largura <= limClassif + 3
        ) {
          conta.codigo = s;
        } else if (c.classificacao && !conta.classificacao && !texto.length && NUMERO.test(s) && t.x < limDescricao - 2) {
          conta.classificacao = s;
        } else {
          texto.push(t);
        }
      }
      if (texto.length) {
        conta.descricao = juntar(texto).replace(/\s+/g, " ").trim();
        conta.xDescricao = texto[0].x;
      }
      const temChave = !!(conta.codigo || conta.classificacao);
      const temValor = Object.keys(conta.valores).length > 0;
      const perto = anterior && anterior.pagina === p && anterior.y - l.y <= corpo * 1.6;

      if (!temChave && !temValor) {
        // continuação da descrição quebrada em duas linhas
        if (anterior && perto && (anterior.codigo || anterior.classificacao) && conta.descricao)
          anterior.descricao = `${anterior.descricao} ${conta.descricao}`.trim();
        continue;
      }
      if (!temChave && temValor && anterior && perto && !Object.keys(anterior.valores).length) {
        // os valores saíram na linha de baixo da conta
        anterior.valores = conta.valores;
        if (conta.descricao) anterior.descricao = `${anterior.descricao} ${conta.descricao}`.trim();
        continue;
      }
      contas.push(conta);
      anterior = conta;
    }
  }
  if (!cols)
    throw new Error(
      "Não encontrei os títulos das colunas no PDF (Classificação ou Código, Descrição e Saldo atual). Confira se é o Balancete do Domínio.",
    );

  if (!cols.classificacao) {
    classificarPeloRecuo(contas.filter((c) => c.codigo));
    avisos.push(
      "O PDF não traz a coluna Classificação: montei os níveis pelo recuo das contas. Para guardar a classificação igual à do Domínio, emita o balancete com a classificação.",
    );
  }

  const ordem: Coluna[] = ["codigo", "classificacao", "descricao", ...VALORES];
  const matriz: string[][] = [
    ...cabecalho.slice(0, 14),
    ordem.map((k) => TITULOS[k]),
    ...contas.map((c) => [c.codigo, c.classificacao, c.descricao, ...VALORES.map((k) => c.valores[k] ?? "")]),
  ];
  return { matriz, avisos };
}
