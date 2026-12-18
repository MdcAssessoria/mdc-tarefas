// Testes da leitura do balancete em PDF: trechos montados à mão no formato que o pdf.js devolve (posição de cada texto).
import { describe, expect, it } from "vitest";
import { lerBalancete } from "./leitura";
import { matrizDoBalancetePdf, type TrechoPdf } from "./pdf";

// cada caractere ~3,5 pt de largura, como a letra 7 do Domínio
const t = (texto: string, x: number, y: number, fonte = 6.2, pagina = 1): TrechoPdf => ({
  texto,
  x,
  y,
  largura: texto.length * 3.5,
  fonte,
  pagina,
});
// número alinhado à direita na borda `dir`
const v = (texto: string, dir: number, y: number, pagina = 1) => t(texto, dir - texto.length * 3.5, y, 6.2, pagina);

function cabecalho(comClassificacao: boolean): TrechoPdf[] {
  return [
    t("Empresa:", 0, 834, 7),
    t("EMPRESA TESTE LTDA", 44, 834, 7),
    t("Folha:", 490, 834, 7),
    t("C.N.P.J.:", 0, 825, 7),
    t("11.222.333/0001-81", 44, 825, 7),
    t("Período:", 0, 816, 7),
    t("01/09/2026 - 30/09/2026", 44, 816, 7),
    t("BALANCETE", 260, 788, 7),
    t("Código", 1, 770, 7),
    ...(comClassificacao ? [t("Classificação", 30, 770, 7)] : []),
    t("Descrição da conta", comClassificacao ? 108 : 28, 770, 7),
    t("Saldo Anterior", 300, 770, 7),
    t("Débito", 399, 770, 7),
    t("Crédito", 467, 770, 7),
    t("Saldo Atual", 524, 770, 7),
  ];
}
// bordas direitas dos títulos (300+14*3,5 = 349; 399+21 = 420; 467+24,5 = 491,5; 524+38,5 = 562,5)
const conta = (y: number, cod: string, clas: string | null, desc: string, xDesc: number, vals: string[]) => [
  v(cod, 25, y),
  ...(clas ? [t(clas, 30, y)] : []),
  t(desc, xDesc, y),
  v(vals[0], 349, y),
  v(vals[1], 420, y),
  v(vals[2], 491.5, y),
  v(vals[3], 562.5, y),
];

describe("balancete em PDF", () => {
  it("lê o cabeçalho, as colunas, a descrição quebrada e ignora o título de grupo repetido", () => {
    const trechos = [
      ...cabecalho(true),
      ...conta(758, "1", "1", "ATIVO", 109, ["0,00", "1.000,00", "0,00", "1.000,00D"]),
      t("ATIVO", 0.7, 756, 8.9), // marcador do Domínio, letra maior
      ...conta(748, "10007", "1.1", "NEXUS GESTÃ", 114, ["0,00", "1.000,00", "0,00", "1.000,00D"]),
      t("", 152.5, 748), // glifo de controle colado
      t("O DE PESSOAS", 152.5, 748),
      t("ORGANIZACIONAL LTDA", 114, 741), // continuação da descrição
      ...conta(728, "2", "2", "PASSIVO", 109, ["0,00", "0,00", "1.000,00", "1.000,00C"]),
      t("Sistema licenciado para MDC", 0, 2),
    ];
    const { matriz, avisos } = matrizDoBalancetePdf(trechos);
    expect(avisos).toEqual([]);
    const l = lerBalancete(matriz);
    expect(l.cabecalho).toMatchObject({
      empresa: "EMPRESA TESTE LTDA",
      cnpj: "11.222.333/0001-81",
      inicio: "2026-09-01",
      fim: "2026-09-30",
    });
    expect(l.linhas.map((x) => [x.codigo, x.classificacao, x.descricao, x.debitos, x.creditos, x.saldo_atual])).toEqual([
      [null, "1", "ATIVO", 1000, 0, 1000],
      ["10007", "1.1", "NEXUS GESTÃO DE PESSOAS ORGANIZACIONAL LTDA", 1000, 0, 1000],
      [null, "2", "PASSIVO", 0, 1000, -1000],
    ]);
  });

  it("sem a coluna Classificação monta os níveis pelo recuo e avisa", () => {
    const trechos = [
      ...cabecalho(false),
      ...conta(758, "1", null, "ATIVO", 35, ["0,00", "500,00", "0,00", "500,00D"]),
      ...conta(749, "2", null, "ATIVO CIRCULANTE", 41, ["0,00", "500,00", "0,00", "500,00D"]),
      ...conta(740, "12", null, "CLIENTES", 47, ["0,00", "300,00", "0,00", "300,00D"]),
      ...conta(731, "18", null, "OUTROS CRÉDITOS", 47, ["0,00", "200,00", "0,00", "200,00D"]),
      ...conta(722, "149", null, "PASSIVO", 35, ["0,00", "0,00", "500,00", "500,00C"]),
    ];
    const { matriz, avisos } = matrizDoBalancetePdf(trechos);
    expect(avisos[0]).toMatch(/recuo/);
    const l = lerBalancete(matriz);
    expect(l.linhas.map((x) => [x.codigo, x.classificacao, x.analitica])).toEqual([
      [null, "1", false], // código igual à classificação fica só como classificação
      ["2", "1.1", false],
      ["12", "1.1.1", true],
      ["18", "1.1.2", true],
      ["149", "2", true],
    ]);
  });

  it("separa código e classificação colados no mesmo trecho e lê títulos num trecho só", () => {
    const trechos = [
      t("Empresa: 1298 - TESTE LTDA.", 30, 791, 8),
      t("CNPJ:47.755.820/0001-57", 400, 791, 7),
      t("Balancete de 01/01/2026 a 30/06/2026", 30, 803, 10),
      t("CONTA", 31, 775, 7),
      t("CLASSIFICAÇÃO NOME DA CONTA CONTÁBIL", 60, 775, 7),
      t("SALDO ANTERIOR", 300, 775, 7),
      t("DÉBITO", 399, 775, 7),
      t("CRÉDITO", 467, 775, 7),
      t("SALDO ATUAL", 524, 775, 7),
      t("11 1.1.2.01", 48, 760),
      t("CLIENTES", 130, 760),
      v("100,00", 349, 760),
      v("50,00", 420, 760),
      v("0,00", 491.5, 760),
      v("150,00", 562.5, 760),
    ];
    const l = lerBalancete(matrizDoBalancetePdf(trechos).matriz);
    expect(l.cabecalho.codigoEmpresa).toBe("1298");
    expect(l.linhas[0]).toMatchObject({ codigo: "11", classificacao: "1.1.2.01", descricao: "CLIENTES", saldo_atual: 150 });
  });

  it("PDF sem texto (digitalizado) dá erro claro", () => {
    expect(() => matrizDoBalancetePdf([])).toThrow(/digitalizado/);
  });
  it("lê o balancete salvo do Excel: CODIGO | CONTA | NOME, CNPJ quebrado e classificação sem pontos", () => {
    const linha = (y: number, cod: string, clas: string, desc: string, xDesc: number, vals: string[]) => [
      v(cod, 25, y),
      t(clas, 30, y),
      t(desc, xDesc, y),
      v(vals[0], 349, y),
      v(vals[1], 420, y),
      v(vals[2], 491.5, y),
      v(vals[3], 562.5, y),
    ];
    const trechos = [
      t("Empresa:", 0, 834, 7),
      t("GREEN TESTE LTDA", 44, 834, 7),
      t("Folha:", 448, 834, 7),
      t("1,00D", 540, 834, 7),
      t("C.N.P.J.:", 0, 825, 7),
      t("11.222.333/000", 44, 825, 7),
      t("1-81", 44, 816, 7),
      t("Número livro:", 448, 825, 7),
      t("Período:", 0, 807, 7),
      t("01/01/2026 - 30/06/2026", 44, 807, 7),
      t("CODIGO", 1, 790, 7),
      t("CONTA", 30, 790, 7),
      t("NOME", 150, 790, 7),
      t("BALANCETE SALDO ANTERIOR", 265, 790, 7),
      t("DÉBITO", 399, 790, 7),
      t("CRÉDITO", 467, 790, 7),
      t("SALDO ATUAL", 524, 790, 7),
      ...linha(770, "1", "1", "ATIVO", 75, ["0,00", "800,00D", "0,00", "800,00D"]),
      ...linha(761, "4", "11101", "CAIXA", 80, ["0,00", "800,00D", "0,00", "800,00D"]),
      ...linha(752, "5", "11101000001", "CAIXA GERAL", 85, ["0,00", "500,00D", "0,00", "500,00D"]),
      ...linha(743, "8", "11101000002", "CAIXA FILIAL", 85, ["0,00", "300,00D", "0,00", "300,00D"]),
      ...linha(734, "149", "2", "PASSIVO", 75, ["0,00", "0,00", "800,00D", "800,00C"]),
    ];
    const l = lerBalancete(matrizDoBalancetePdf(trechos).matriz);
    expect(l.cabecalho).toMatchObject({ empresa: "GREEN TESTE LTDA", cnpj: "11.222.333/0001-81", inicio: "2026-01-01" });
    expect(l.linhas.map((x) => [x.codigo, x.classificacao, x.descricao, x.nivel, x.analitica, x.creditos, x.saldo_atual])).toEqual([
      [null, "1", "ATIVO", 1, false, 0, 800],
      ["4", "1.1101", "CAIXA", 2, false, 0, 800],
      ["5", "1.1101.000001", "CAIXA GERAL", 3, true, 0, 500],
      ["8", "1.1101.000002", "CAIXA FILIAL", 3, true, 0, 300],
      ["149", "2", "PASSIVO", 1, true, 800, -800],
    ]);
    expect(l.avisos).toEqual([expect.stringMatching(/sem pontos/)]);
  });
});
