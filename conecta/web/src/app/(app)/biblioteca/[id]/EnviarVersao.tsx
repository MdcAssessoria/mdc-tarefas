// Janela de envio do PDF: conta páginas e palavras no navegador, calcula a impressão digital, mostra o tempo mínimo
// de leitura (pode reduzir com motivo), envia o arquivo para a pasta do documento e publica a versão.
"use client";
import { useState } from "react";
import { Upload, X } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { analisarPdf, hashSha256 } from "@/dominios/arquivos/pdf";
import { tempoLeitura, textoTempo } from "@/dominios/leitura/tempo";
import { BotaoAcao, Mensagem, Modal } from "@/components/ui";

interface Info { arquivo: File; bytes: Uint8Array; paginas: number; palavras: number; hash: string }

export function EnviarVersao({ doc, primeira, aoFechar, aoPublicar }: { doc: { id: string; codigo: string }; primeira: boolean; aoFechar: () => void; aoPublicar: () => void }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [lendo, setLendo] = useState(false);
  const [mudancas, setMudancas] = useState("");
  const [novaLeitura, setNovaLeitura] = useState(true);
  const [reduzir, setReduzir] = useState(false);
  const [tempo, setTempo] = useState("");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const calculado = info ? tempoLeitura(info.palavras, info.paginas, 200) : 0;

  async function escolher(f: File | undefined) {
    setErro(null); setInfo(null);
    if (!f) return;
    if (!/\.pdf$/i.test(f.name)) return setErro("Envie o documento em PDF.");
    if (f.size > 50 * 1024 * 1024) return setErro("O PDF passa de 50 MB.");
    setLendo(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const [a, hash] = await Promise.all([analisarPdf(bytes), hashSha256(bytes)]);
      if (a.palavras < 20) setErro("Este PDF quase não tem texto (parece digitalizado). O tempo de leitura será contado só pelas páginas.");
      setInfo({ arquivo: f, bytes, ...a, hash });
    } catch { setErro("Não foi possível ler o PDF."); } finally { setLendo(false); }
  }

  async function publicar() {
    if (!info) return;
    setErro(null);
    try {
      const caminho = await rpc<string>("documento_versao_caminho", { p_doc: doc.id, p_extensao: "pdf" });
      const up = await supabase().storage.from("documentos").upload(caminho, info.bytes, { contentType: "application/pdf", upsert: false });
      if (up.error && !/exists/i.test(up.error.message)) throw new Error("Não foi possível enviar o arquivo. Tente de novo.");
      await rpc("documento_versao_publicar", { p_doc: doc.id, p: {
        arquivo: caminho, nome_arquivo: info.arquivo.name, mime: "application/pdf", tamanho: info.arquivo.size, hash: info.hash,
        palavras: info.palavras, paginas: info.paginas, mudancas, nova_leitura: novaLeitura,
        tempo_minimo: reduzir && tempo ? Number(tempo) * 60 : null, tempo_motivo: reduzir ? motivo : null } });
      aoPublicar();
    } catch (e) { setErro(traduzirErro(e)); }
  }

  return (
    <Modal titulo={`${primeira ? "Primeira versão" : "Nova versão"} · ${doc.codigo}`} aberto aoFechar={aoFechar} largura="2xl"
      rodape={<>
        <BotaoAcao icone={<Upload size={16} />} aoClicar={publicar} desabilitado={!info || (!primeira && mudancas.trim().length < 5) || (reduzir && motivo.trim().length < 5)}>Publicar versão</BotaoAcao>
        <button className="btn" onClick={aoFechar}><X size={14} />Voltar</button>
      </>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="campo sm:col-span-2"><span>Arquivo PDF</span>
          <input type="file" accept="application/pdf,.pdf" required className="entrada" onChange={(e) => escolher(e.target.files?.[0])} /></label>
        {lendo && <p className="text-sm text-suave sm:col-span-2">Lendo o PDF…</p>}
        {info && <div className="sm:col-span-2"><Mensagem tipo="ok">{info.paginas} página(s), {info.palavras} palavras · leitura mínima de <b>{textoTempo(calculado)}</b>.</Mensagem></div>}
        {!primeira && <label className="campo sm:col-span-2"><span>O que mudou nesta versão</span>
          <textarea className="entrada" rows={2} required value={mudancas} onChange={(e) => setMudancas(e.target.value)} /></label>}
        {!primeira && <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={novaLeitura} onChange={(e) => setNovaLeitura(e.target.checked)} />
          Pedir nova leitura às funções marcadas como obrigatório</label>}
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={reduzir} onChange={(e) => setReduzir(e.target.checked)} />Reduzir o tempo mínimo de leitura</label>
        {reduzir && <>
          <label className="campo"><span>Tempo mínimo (minutos)</span><input className="entrada" inputMode="numeric" required value={tempo} onChange={(e) => setTempo(e.target.value.replace(/\D/g, "").slice(0, 3))} /></label>
          <label className="campo"><span>Motivo</span><input className="entrada" required value={motivo} onChange={(e) => setMotivo(e.target.value)} /></label>
        </>}
        {erro && <div className="sm:col-span-2"><Mensagem tipo={info ? "aviso" : "erro"}>{erro}</Mensagem></div>}
      </div>
    </Modal>
  );
}
