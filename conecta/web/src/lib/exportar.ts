// Exportação de listas para Excel e PDF, do jeito que está filtrado na tela. Carregado sob demanda.
export interface Coluna<T> {
  titulo: string;
  valor: (l: T) => string | number | null | undefined;
  largura?: number;
}

function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function exportarExcel<T>(nome: string, titulo: string, colunas: Coluna<T>[], linhas: T[]) {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(titulo.slice(0, 30));
  ws.views = [{ showGridLines: false }];
  ws.addRow([titulo]).font = { bold: true, size: 13, color: { argb: "FF0E3B5C" } };
  ws.addRow([]);
  const cab = ws.addRow(colunas.map((c) => c.titulo));
  cab.font = { bold: true, color: { argb: "FFFFFFFF" } };
  cab.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E3B5C" } }));
  for (const l of linhas) ws.addRow(colunas.map((c) => c.valor(l) ?? ""));
  colunas.forEach((c, i) => (ws.getColumn(i + 1).width = c.largura ?? 22));
  const buf = await wb.xlsx.writeBuffer();
  baixar(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${nome}.xlsx`);
}

export async function exportarPdf<T>(nome: string, titulo: string, colunas: Coluna<T>[], linhas: T[]) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const fonte = await pdf.embedFont(StandardFonts.Helvetica);
  const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [L, A, M] = [842, 595, 36]; // A4 deitado
  const total = colunas.reduce((s, c) => s + (c.largura ?? 22), 0);
  const larg = colunas.map((c) => ((c.largura ?? 22) / total) * (L - 2 * M));
  const limpa = (t: string) => t.replace(/[^\x20-\xFF]/g, "");
  const cortar = (t: string, w: number, f = fonte) => {
    let s = limpa(t);
    while (s && f.widthOfTextAtSize(s, 8) > w - 4) s = s.slice(0, -1);
    return s;
  };
  let pag = pdf.addPage([L, A]);
  let y = A - M;
  const cabecalho = () => {
    pag.drawText(limpa(titulo), { x: M, y, size: 13, font: negrito, color: rgb(0.055, 0.231, 0.361) });
    y -= 22;
    let x = M;
    pag.drawRectangle({ x: M, y: y - 4, width: L - 2 * M, height: 16, color: rgb(0.055, 0.231, 0.361) });
    colunas.forEach((c, i) => {
      pag.drawText(cortar(c.titulo, larg[i], negrito), { x: x + 2, y, size: 8, font: negrito, color: rgb(1, 1, 1) });
      x += larg[i];
    });
    y -= 16;
  };
  cabecalho();
  for (const l of linhas) {
    if (y < M + 20) {
      pag = pdf.addPage([L, A]);
      y = A - M;
      cabecalho();
    }
    let x = M;
    colunas.forEach((c, i) => {
      pag.drawText(cortar(String(c.valor(l) ?? ""), larg[i]), { x: x + 2, y, size: 8, font: fonte });
      x += larg[i];
    });
    y -= 13;
  }
  pdf.getPages().forEach((p, i, todas) =>
    p.drawText(`Ledgra Conecta · página ${i + 1} de ${todas.length}`, { x: M, y: 18, size: 7, font: fonte, color: rgb(0.4, 0.4, 0.4) }),
  );
  baixar(new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }), `${nome}.pdf`);
}
