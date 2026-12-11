// Testes das peças puras do aviso da Caixa do cliente (deno test, sem rede).
// Rode: cd supabase/functions/portal-avisar && deno test --config deno.json mensagens_test.ts
function assert(c: boolean, m = "falhou") {
  if (!c) throw new Error(m);
}
const assertEquals = (a: unknown, b: unknown) => assert(JSON.stringify(a) === JSON.stringify(b), `${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
const assertStringIncludes = (s: string, t: string) => assert(s.includes(t), `não tem: ${t}`);
import { agrupar, corpoEmail, linkDoGrupo, numeroWhatsapp, parametrosWhatsapp, type LinhaAviso } from "./mensagens.ts";

const base: LinhaAviso = {
  id: 1,
  cliente_id: "c1",
  cliente: "ACME Ltda",
  user_id: "u1",
  pessoa: "Maria Souza",
  email: "maria@acme.com.br",
  celular: "5511999991234",
  avisar_email: true,
  avisar_whatsapp: true,
  arquivo_id: "a1",
  arquivo: "Guia DAS.pdf",
  area: "fiscal",
  competencia: "2026-11-01",
};

Deno.test("junta os documentos da mesma pessoa e cliente numa mensagem", () => {
  const g = agrupar([base, { ...base, id: 2, arquivo_id: "a2", arquivo: "Holerites.pdf", area: "dp" }, { ...base, id: 3, user_id: "u2" }]);
  assertEquals(g.length, 2);
  assertEquals(g[0].ids, [1, 2]);
  assertEquals(g[0].documentos.length, 2);
});

Deno.test("link abre o documento quando é um só; senão a caixa", () => {
  const [um] = agrupar([base]);
  assertEquals(linkDoGrupo(um), "https://hub.mdcassessoria.com/portal?empresa=c1&aba=documentos&arquivo=a1");
  const [dois] = agrupar([base, { ...base, id: 2, arquivo_id: "a2" }]);
  assertEquals(linkDoGrupo(dois), "https://hub.mdcassessoria.com/portal?empresa=c1&aba=documentos");
});

Deno.test("e-mail sem anexo, com o nome e o link; escapa o HTML", () => {
  const [g] = agrupar([{ ...base, arquivo: "<b>x</b>.pdf" }]);
  const html = corpoEmail(g);
  assertStringIncludes(html, "Olá, Maria.");
  assertStringIncludes(html, "&lt;b&gt;x&lt;/b&gt;.pdf (Fiscal · 11/2026)");
  assertStringIncludes(html, "Abrir e acompanhar no Portal");
});

Deno.test("WhatsApp: 4 campos, no máximo 5 nomes e sem quebra de linha", () => {
  const linhas = Array.from({ length: 7 }, (_, i) => ({ ...base, id: i, arquivo_id: `a${i}`, arquivo: `Doc\n${i}.pdf` }));
  const p = parametrosWhatsapp(agrupar(linhas)[0]);
  assertEquals(p.length, 4);
  assertEquals(p[0], "Maria");
  assertStringIncludes(p[2], "e mais 2");
  assert(!p[2].includes("\n"));
});

Deno.test("número do WhatsApp com DDI", () => {
  assertEquals(numeroWhatsapp("11999991234"), "5511999991234");
  assertEquals(numeroWhatsapp("5511999991234"), "5511999991234");
  assertEquals(numeroWhatsapp("123"), null);
  assertEquals(numeroWhatsapp(null), null);
});
