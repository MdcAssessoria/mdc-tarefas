// Leitura obrigatória: abre o documento (ou o comunicado) dentro da intranet e só libera "Li e estou ciente" quando
// todas as páginas passaram pela tela e o tempo mínimo foi cumprido com a tela em uso (aba visível e a pessoa ativa).
// O servidor confere de novo o tempo pela hora da abertura (leitura_abrir) e grava o registro que não muda.
"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Clock, FileText, PauseCircle } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtData } from "@/lib/formato";
import { RelogioLeitura, textoTempo } from "@/dominios/leitura/tempo";
import { BotaoAcao, Cabecalho, Mensagem } from "@/components/ui";
import { VisorPdf } from "@/components/VisorPdf";

interface Abertura { tempo_minimo: number; paginas: number; hash: string | null; arquivo: string | null }

export default function Ler({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const carga = useConsulta(useCallback(async () => {
    const db = supabase();
    const l = exigir(await db.from("leituras").select("id, situacao, prazo, documento:documentos(codigo, titulo), versao:documento_versoes(versao), comunicado:comunicados(codigo, titulo, texto)")
      .eq("id", id).single()) as unknown as { situacao: string; prazo: string; documento: { codigo: string; titulo: string } | null;
        versao: { versao: number } | null; comunicado: { codigo: string; titulo: string; texto: string } | null };
    if (l.situacao !== "pendente") return { l, abertura: null, bytes: null };
    const abertura = await rpc<Abertura>("leitura_abrir", { p_leitura: id });
    let bytes: Uint8Array | null = null;
    if (abertura.arquivo) {
      const { data, error } = await db.storage.from("documentos").download(abertura.arquivo);
      if (error || !data) throw new Error("Não foi possível abrir o arquivo.");
      bytes = new Uint8Array(await data.arrayBuffer());
    }
    return { l, abertura, bytes };
  }, [id]));

  if (carga.carregando) return <p className="text-sm text-suave">Abrindo…</p>;
  if (carga.erro || !carga.dados) return <Mensagem tipo="erro">{carga.erro}</Mensagem>;
  const { l, abertura, bytes } = carga.dados;
  const titulo = l.documento?.titulo ?? l.comunicado?.titulo ?? "";
  const sub = `${l.documento?.codigo ?? l.comunicado?.codigo ?? ""}${l.versao ? ` · versão ${l.versao.versao}` : ""} · prazo ${fmtData(l.prazo)}`;
  if (!abertura)
    return (<><Cabecalho icone={<FileText size={20} />} titulo={titulo} sub={sub} />
      <Mensagem tipo={l.situacao === "lida" ? "ok" : "aviso"}>{l.situacao === "lida" ? "Você já confirmou a ciência desta leitura." : "Esta leitura foi dispensada."}</Mensagem></>);
  return <Leitor id={id} titulo={titulo} sub={sub} abertura={abertura} bytes={bytes} texto={l.comunicado?.texto ?? null} />;
}

function Leitor({ id, titulo, sub, abertura, bytes, texto }: { id: string; titulo: string; sub: string; abertura: Abertura; bytes: Uint8Array | null; texto: string | null }) {
  const relogio = useRef<RelogioLeitura | null>(null);
  const [ativos, setAtivos] = useState(0);
  const [parado, setParado] = useState(false);
  const [vistas, setVistas] = useState<Set<number>>(new Set());
  const [feito, setFeito] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    relogio.current = new RelogioLeitura(Date.now());
    const mexeu = () => relogio.current?.interacao(Date.now());
    const eventos = ["scroll", "mousemove", "keydown", "touchstart", "click", "wheel"] as const;
    eventos.forEach((e) => window.addEventListener(e, mexeu, { passive: true }));
    const t = setInterval(() => {
      const r = relogio.current!;
      setAtivos(r.tique(Date.now(), document.visibilityState === "visible" && document.hasFocus()));
      setParado(r.parado);
    }, 1000);
    return () => { clearInterval(t); eventos.forEach((e) => window.removeEventListener(e, mexeu)); };
  }, []);
  // comunicado (texto): a "página" conta quando o fim do texto aparece na tela
  useEffect(() => {
    if (bytes || !fim.current) return;
    const obs = new IntersectionObserver((e) => { if (e[0].isIntersecting) setVistas(new Set([1])); });
    obs.observe(fim.current);
    return () => obs.disconnect();
  }, [bytes]);
  const verPagina = useCallback((n: number) => setVistas((v) => (v.has(n) ? v : new Set(v).add(n))), []);

  const falta = Math.max(0, abertura.tempo_minimo - ativos);
  const paginasOk = vistas.size >= abertura.paginas;
  const pronto = paginasOk && falta === 0;

  async function confirmar() {
    setErro(null);
    try {
      await rpc("ciencia_registrar", { p_leitura: id, p: { segundos_ativos: Math.floor(ativos), paginas_vistas: vistas.size, dispositivo: navigator.userAgent.slice(0, 200) } });
      setFeito(true);
    } catch (e) { setErro(traduzirErro(e)); }
  }

  return (
    <>
      <Cabecalho icone={<FileText size={20} />} titulo={titulo} sub={sub} acoes={<Link href="/" className="btn"><ArrowLeft size={14} />Início</Link>} />
      {bytes ? <VisorPdf bytes={bytes} aoVerPagina={verPagina} /> : <article className="cartao mx-auto max-w-3xl whitespace-pre-wrap leading-relaxed">{texto}</article>}
      <div ref={fim} />
      <div className="sticky bottom-0 mt-4 border-t border-borda bg-white/95 p-3 backdrop-blur">
        {feito ? <Mensagem tipo="ok"><CheckCircle2 size={14} className="inline" /> Ciência registrada. Obrigado! <Link href="/" className="font-semibold underline">Voltar ao início</Link></Mensagem> : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-suave">
              <span className={paginasOk ? "text-emerald-700" : ""}>Páginas: {vistas.size} de {abertura.paginas}</span>
              {" · "}
              <span className={falta === 0 ? "text-emerald-700" : ""}><Clock size={13} className="inline" /> {falta === 0 ? "tempo cumprido" : `faltam ${textoTempo(falta)}`}</span>
              {parado && falta > 0 && <span className="ml-2 text-ambar"><PauseCircle size={13} className="inline" /> pausado: role ou toque na tela para continuar</span>}
            </div>
            <BotaoAcao classe="btn-destaque" icone={<CheckCircle2 size={16} />} aoClicar={confirmar} desabilitado={!pronto}>Li e estou ciente</BotaoAcao>
          </div>
        )}
        {erro && <div className="mt-2"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      </div>
    </>
  );
}
