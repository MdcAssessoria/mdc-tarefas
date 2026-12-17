// Comunicado publicado: texto, marca "visto", leva à leitura com ciência quando exigida e mostra o painel de quem leu
// para o autor e a diretoria. Retirar pede motivo.
"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, BookOpenCheck, Megaphone, Undo2 } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtData, fmtDataHora } from "@/lib/formato";
import { Cabecalho, Chip, JanelaMotivo, Mensagem } from "@/components/ui";
import { ehDiretoria, useSessao } from "@/components/sessao";
import { PainelLeitura } from "@/components/PainelLeitura";

export default function Comunicado({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const s = useSessao();
  const [retirar, setRetirar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const { dados, erro: erroCarga, carregando, recarregar } = useConsulta(useCallback(async () => {
    const db = supabase();
    const c = exigir(await db.from("comunicados").select("*, autor:pessoas!comunicados_autor_id_fkey(nome)").eq("id", id).single()) as Record<string, unknown> & {
      titulo: string; texto: string; codigo: string; situacao: string; urgencia: string; publicado_em: string; exige_ciencia: boolean;
      prazo: string | null; autor_id: string; autor: { nome: string } | null; retirado_motivo: string | null };
    const leitura = exigir(await db.from("leituras").select("id, situacao").eq("comunicado_id", id).eq("pessoa_id", s.pessoa_id).maybeSingle()) as { id: string; situacao: string } | null;
    return { c, leitura };
  }, [id, s.pessoa_id]));
  useEffect(() => { if (dados?.c.situacao === "publicado") void rpc("comunicado_visto", { p_id: id }).catch(() => undefined); }, [dados, id]);

  if (carregando) return <p className="text-sm text-suave">Carregando…</p>;
  if (erroCarga || !dados) return <Mensagem tipo="erro">{erroCarga ?? "Comunicado não encontrado."}</Mensagem>;
  const { c, leitura } = dados;
  const dono = c.autor_id === s.pessoa_id || ehDiretoria(s);
  return (
    <>
      <Cabecalho icone={<Megaphone size={20} />} titulo={c.titulo} sub={`${c.codigo ?? "Rascunho"} · ${c.autor?.nome ?? ""} · ${fmtDataHora(c.publicado_em)}`}
        acoes={<>
          <Link href="/comunicados" className="btn"><ArrowLeft size={14} />Comunicados</Link>
          {dono && c.situacao === "publicado" && <button className="btn-perigo" onClick={() => setRetirar(true)}><Undo2 size={14} />Retirar</button>}
        </>} />
      <div className="mb-3 flex flex-wrap gap-2">
        {c.urgencia === "urgente" && <Chip tom="vermelho">Urgente</Chip>}
        {c.situacao === "retirado" && <Chip tom="vermelho">Retirado: {c.retirado_motivo}</Chip>}
        {c.exige_ciencia && <Chip tom="ambar">Ciência até {fmtData(c.prazo)}</Chip>}
      </div>
      {leitura?.situacao === "pendente" && (
        <div className="mb-4"><Mensagem tipo="aviso">
          Este comunicado pede a sua ciência. <Link className="font-semibold underline" href={`/ler/${leitura.id}`}><BookOpenCheck size={14} className="inline" /> Ler e confirmar</Link>
        </Mensagem></div>
      )}
      {leitura?.situacao === "lida" && <div className="mb-4"><Mensagem tipo="ok">Você já confirmou a ciência deste comunicado.</Mensagem></div>}
      <article className="cartao whitespace-pre-wrap leading-relaxed">{c.texto}</article>
      {erro && <div className="mt-3"><Mensagem tipo="erro">{erro}</Mensagem></div>}
      {dono && c.exige_ciencia && c.situacao !== "rascunho" && <div className="mt-6"><PainelLeitura comunicado={id} titulo={`Ciência · ${c.codigo}`} /></div>}
      <JanelaMotivo aberto={retirar} aoFechar={() => setRetirar(false)} titulo="Retirar comunicado" rotulo="Retirar"
        texto="O comunicado sai do mural e as ciências ainda pendentes são dispensadas. As já registradas ficam guardadas."
        aoConfirmar={async (motivo) => { try { await rpc("comunicado_retirar", { p_id: id, p_motivo: motivo }); recarregar(); return true; } catch (e) { setErro(traduzirErro(e)); return false; } }} />
    </>
  );
}
