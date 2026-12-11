// Peças puras da Função portal-avisar (testadas em mensagens_test.ts, sem rede): junta os avisos da fila por pessoa,
// monta o e-mail e os campos do modelo do WhatsApp e o link que abre o documento no Portal. O arquivo NUNCA vai junto
// (sigilo): a mensagem só avisa e leva o link, e o Portal exige login. Caixa do cliente (migração 139).

/** Endereço oficial do HUB (o mesmo da Função convite). */
export const HUB = "https://hub.mdcassessoria.com";

export interface LinhaAviso {
  id: number;
  cliente_id: string;
  cliente: string;
  user_id: string;
  pessoa: string | null;
  email: string | null;
  celular: string | null;
  avisar_email: boolean;
  avisar_whatsapp: boolean;
  arquivo_id: string;
  arquivo: string;
  area: string | null;
  competencia: string | null;
}

export interface Grupo {
  /** pessoa × cliente: cada pessoa recebe UMA mensagem por cliente com tudo o que chegou */
  chave: string;
  ids: number[];
  cliente_id: string;
  cliente: string;
  pessoa: string;
  email: string | null;
  celular: string | null;
  avisar_email: boolean;
  avisar_whatsapp: boolean;
  documentos: { id: string; nome: string; area: string | null; competencia: string | null }[];
}

const NOME_AREA: Record<string, string> = {
  fiscal: "Fiscal",
  dp: "Departamento Pessoal",
  contabil: "Contábil",
  societario: "Societário",
  financeiro: "Financeiro",
  outros: "Outros",
};
export const nomeArea = (a: string | null) => NOME_AREA[a ?? ""] ?? "Outros";

/** "2026-11-01" → "11/2026". */
export const competenciaBR = (c: string | null) => (c ? `${c.slice(5, 7)}/${c.slice(0, 4)}` : "");

export function agrupar(linhas: LinhaAviso[]): Grupo[] {
  const mapa = new Map<string, Grupo>();
  for (const l of linhas) {
    const chave = `${l.user_id}|${l.cliente_id}`;
    let g = mapa.get(chave);
    if (!g) {
      g = {
        chave,
        ids: [],
        cliente_id: l.cliente_id,
        cliente: l.cliente,
        pessoa: (l.pessoa ?? "").trim() || "cliente",
        email: l.email,
        celular: l.celular,
        avisar_email: l.avisar_email,
        avisar_whatsapp: l.avisar_whatsapp,
        documentos: [],
      };
      mapa.set(chave, g);
    }
    g.ids.push(l.id);
    if (!g.documentos.some((d) => d.id === l.arquivo_id))
      g.documentos.push({ id: l.arquivo_id, nome: l.arquivo, area: l.area, competencia: l.competencia });
  }
  return [...mapa.values()];
}

/** Link que abre a Caixa do cliente; com um documento só, já abre nele. */
export function linkDoGrupo(g: Pick<Grupo, "cliente_id" | "documentos">): string {
  const base = `${HUB}/portal?empresa=${encodeURIComponent(g.cliente_id)}&aba=documentos`;
  return g.documentos.length === 1 ? `${base}&arquivo=${encodeURIComponent(g.documentos[0].id)}` : base;
}

const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const primeiroNome = (s: string) => s.split(/\s+/)[0] || s;

export function assuntoEmail(g: Grupo): string {
  const n = g.documentos.length;
  return n === 1
    ? `${g.cliente}: novo documento no Portal da MDC`
    : `${g.cliente}: ${n} novos documentos no Portal da MDC`;
}

const linhaDoc = (d: Grupo["documentos"][number]) =>
  `${d.nome} (${nomeArea(d.area)}${d.competencia ? ` · ${competenciaBR(d.competencia)}` : ""})`;

/** E-mail simples, com a lista dos documentos e o botão para abrir no Portal. */
export function corpoEmail(g: Grupo): string {
  const itens = g.documentos.map((d) => `<li style="margin:4px 0">${escapar(linhaDoc(d))}</li>`).join("");
  const link = linkDoGrupo(g);
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#0B2820;max-width:560px">
<p>Olá, ${escapar(primeiroNome(g.pessoa))}.</p>
<p>A MDC Assessoria publicou ${g.documentos.length === 1 ? "um documento" : `${g.documentos.length} documentos`} da
<b>${escapar(g.cliente)}</b> na sua caixa do Portal do Cliente:</p>
<ul>${itens}</ul>
<p><a href="${escapar(link)}" style="display:inline-block;background:#0B2820;color:#E2C17E;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold">Abrir e acompanhar no Portal</a></p>
<p style="color:#555;font-size:12px">Por segurança os arquivos não vão anexados: entre no Portal com o seu acesso para ver e baixar.
Qualquer dúvida, responda pelo chat do Portal ou fale com a equipe da MDC.</p>
</div>`;
}

/** Texto de um parâmetro do modelo do WhatsApp: sem quebra de linha, tabulação nem 4+ espaços (regra da Meta). */
export const parametroWhatsapp = (s: string) =>
  s.replace(/[\r\n\t]+/g, " ").replace(/ {4,}/g, "   ").trim().slice(0, 900) || "-";

/**
 * Os 4 campos do corpo do modelo de WhatsApp do Portal (WHATSAPP_MODELO_PORTAL), na ordem:
 * {{1}} primeiro nome · {{2}} empresa · {{3}} documentos (até 5 nomes, "e mais N") · {{4}} link do Portal.
 */
export function parametrosWhatsapp(g: Grupo): string[] {
  const nomes = g.documentos.slice(0, 5).map(linhaDoc);
  const resto = g.documentos.length - nomes.length;
  const docs = nomes.join("; ") + (resto > 0 ? `; e mais ${resto}` : "");
  return [primeiroNome(g.pessoa), g.cliente, docs, linkDoGrupo(g)].map(parametroWhatsapp);
}

/** Celular guardado com DDI (55…) e 12 ou 13 números; senão não manda. */
export function numeroWhatsapp(celular: string | null): string | null {
  const n = (celular ?? "").replace(/\D/g, "");
  if (!n) return null;
  const comDdi = n.length === 10 || n.length === 11 ? `55${n}` : n;
  return /^55\d{10,11}$/.test(comDdi) ? comDdi : null;
}

export const emailValido = (s: string | null) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((s ?? "").trim());
