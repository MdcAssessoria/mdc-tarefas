// Peças de tela do Ledgra Conecta: cabeçalho, estados de lista, janela, chip, mensagem, barra de lista com busca e
// Excel/PDF. Recebem tudo por props (sem regra de negócio).
"use client";
import { useState, type ReactNode } from "react";
import { FileSpreadsheet, FileText, Loader2, Search, X } from "lucide-react";
import type { Coluna } from "@/lib/exportar";

export function Cabecalho({ titulo, sub, icone, acoes }: { titulo: string; sub?: string; icone?: ReactNode; acoes?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        {icone && <span className="mt-0.5 rounded-lg bg-marca-clara p-2 text-marca">{icone}</span>}
        <div>
          <h1 className="text-xl font-semibold text-marca">{titulo}</h1>
          {sub && <p className="text-sm text-suave">{sub}</p>}
        </div>
      </div>
      {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
    </div>
  );
}

export function Chip({ tom, children }: { tom: "verde" | "ambar" | "vermelho" | "azul" | "cinza"; children: ReactNode }) {
  const cores = {
    verde: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    ambar: "bg-amber-50 text-amber-800 ring-amber-200",
    vermelho: "bg-red-50 text-red-800 ring-red-200",
    azul: "bg-marca-clara text-marca ring-sky-200",
    cinza: "bg-slate-100 text-slate-700 ring-slate-200",
  }[tom];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${cores}`}>{children}</span>;
}

export function Mensagem({ tipo, children }: { tipo: "erro" | "ok" | "aviso"; children: ReactNode }) {
  const cores = { erro: "border-red-200 bg-red-50 text-red-800", ok: "border-emerald-200 bg-emerald-50 text-emerald-800", aviso: "border-amber-200 bg-amber-50 text-amber-900" }[tipo];
  return <div role={tipo === "erro" ? "alert" : "status"} className={`rounded-lg border px-3 py-2 text-sm ${cores}`}>{children}</div>;
}

export function EstadoLista({ carregando, erro, vazio, vazioTexto, vazioAcao, children }: {
  carregando: boolean; erro: string | null; vazio: boolean; vazioTexto: string; vazioAcao?: ReactNode; children: ReactNode;
}) {
  if (carregando)
    return (
      <div className="space-y-2" aria-busy="true">
        {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-white" />)}
      </div>
    );
  if (erro) return <Mensagem tipo="erro">{erro}</Mensagem>;
  if (vazio)
    return (
      <div className="cartao flex flex-col items-center gap-3 py-10 text-center text-suave">
        <p>{vazioTexto}</p>
        {vazioAcao}
      </div>
    );
  return <>{children}</>;
}

export function Modal({ titulo, aberto, aoFechar, rodape, largura = "xl", children }: {
  titulo: string; aberto: boolean; aoFechar: () => void; rodape?: ReactNode; largura?: "lg" | "xl" | "2xl" | "3xl"; children: ReactNode;
}) {
  if (!aberto) return null;
  const w = { lg: "max-w-lg", xl: "max-w-xl", "2xl": "max-w-2xl", "3xl": "max-w-3xl" }[largura];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className={`flex max-h-[92vh] w-full ${w} flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl`}>
        <div className="flex items-center justify-between border-b border-borda px-5 py-3">
          <h2 className="font-semibold text-marca">{titulo}</h2>
          <button className="btn-acao" onClick={aoFechar} aria-label="Fechar"><X size={16} /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {rodape && <div className="flex flex-wrap justify-end gap-2 border-t border-borda px-5 py-3">{rodape}</div>}
      </div>
    </div>
  );
}

/** Janela que pede o motivo (mínimo de 5 letras) antes de uma ação que retira, inativa ou dispensa. */
export function JanelaMotivo({ titulo, texto, rotulo, aberto, aoFechar, aoConfirmar }: {
  titulo: string; texto: string; rotulo: string; aberto: boolean; aoFechar: () => void; aoConfirmar: (motivo: string) => Promise<boolean>;
}) {
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  return (
    <Modal titulo={titulo} aberto={aberto} aoFechar={aoFechar} largura="lg"
      rodape={<>
        <button className="btn-perigo" disabled={motivo.trim().length < 5 || ocupado}
          onClick={async () => { setOcupado(true); const ok = await aoConfirmar(motivo.trim()); setOcupado(false); if (ok) { setMotivo(""); aoFechar(); } }}>
          {ocupado && <Loader2 size={14} className="animate-spin" />}{rotulo}
        </button>
        <button className="btn" onClick={aoFechar}><X size={14} />Voltar</button>
      </>}>
      <p className="mb-3 text-sm text-suave">{texto}</p>
      <label className="campo"><span>Motivo</span>
        <textarea className="entrada" rows={3} required value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      </label>
    </Modal>
  );
}

/** Busca + botões de Excel e PDF do que está filtrado. */
export function BarraLista<T>({ busca, aoBuscar, filtros, nome, titulo, colunas, linhas }: {
  busca: string; aoBuscar: (s: string) => void; filtros?: ReactNode; nome: string; titulo: string; colunas: Coluna<T>[]; linhas: T[];
}) {
  const [ocupado, setOcupado] = useState<"" | "x" | "p">("");
  const exportar = async (tipo: "x" | "p") => {
    setOcupado(tipo);
    try {
      const m = await import("@/lib/exportar");
      await (tipo === "x" ? m.exportarExcel : m.exportarPdf)(nome, titulo, colunas, linhas);
    } finally {
      setOcupado("");
    }
  };
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <label className="relative min-w-[200px] flex-1">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-suave" />
        <input className="entrada pl-9" placeholder="Pesquisar…" value={busca} onChange={(e) => aoBuscar(e.target.value)} aria-label="Pesquisar" />
      </label>
      {filtros}
      <button className="btn" onClick={() => exportar("x")} disabled={!linhas.length || !!ocupado}>
        {ocupado === "x" ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}Excel
      </button>
      <button className="btn" onClick={() => exportar("p")} disabled={!linhas.length || !!ocupado}>
        {ocupado === "p" ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}PDF
      </button>
    </div>
  );
}

/** Botão que trava enquanto a ação roda (evita clique duplo). */
export function BotaoAcao({ classe = "btn-primario", icone, children, aoClicar, desabilitado, form, tipo = "button" }: {
  classe?: string; icone?: ReactNode; children: ReactNode; aoClicar?: () => Promise<unknown> | void; desabilitado?: boolean;
  form?: string; tipo?: "button" | "submit";
}) {
  const [ocupado, setOcupado] = useState(false);
  return (
    <button type={tipo} form={form} className={classe} disabled={desabilitado || ocupado}
      onClick={aoClicar ? async () => { setOcupado(true); try { await aoClicar(); } finally { setOcupado(false); } } : undefined}>
      {ocupado ? <Loader2 size={14} className="animate-spin" /> : icone}
      {children}
    </button>
  );
}

/** Normaliza para busca sem acento. */
export function contem(texto: string | null | undefined, busca: string) {
  const n = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return n(texto ?? "").includes(n(busca.trim()));
}
