// Início: o que a pessoa precisa ler (com prazo e atraso) e os comunicados mais recentes.
"use client";
import Link from "next/link";
import { useCallback } from "react";
import { AlertTriangle, BookOpenCheck, ChevronRight, Home, Megaphone } from "lucide-react";
import { supabase, rpc } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtData } from "@/lib/formato";
import { Cabecalho, Chip, EstadoLista } from "@/components/ui";
import { useSessao } from "@/components/sessao";

interface Pendencia { leitura_id: string; tipo: string; titulo: string; codigo: string | null; versao: number | null; prazo: string; atrasada: boolean }
interface Comunicado { id: string; codigo: string; titulo: string; urgencia: string; destaque: boolean; publicado_em: string }

export default function Inicio() {
  const s = useSessao();
  const pend = useConsulta(useCallback(() => rpc<Pendencia[]>("minhas_pendencias"), []));
  const com = useConsulta(useCallback(async () => exigir(await supabase().from("comunicados")
    .select("id, codigo, titulo, urgencia, destaque, publicado_em").eq("situacao", "publicado")
    .order("destaque", { ascending: false }).order("publicado_em", { ascending: false }).limit(6)) as Comunicado[], []));
  const atrasadas = (pend.dados ?? []).filter((p) => p.atrasada).length;

  return (
    <>
      <Cabecalho icone={<Home size={20} />} titulo={`Olá, ${s.nome.split(" ")[0]}`} sub={`${s.conta}${s.setor ? " · " + s.setor : ""}`} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="cartao">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-marca"><BookOpenCheck size={18} />Para ler
            {!!pend.dados?.length && <Chip tom={atrasadas ? "vermelho" : "ambar"}>{pend.dados.length}{atrasadas ? ` · ${atrasadas} atrasada(s)` : ""}</Chip>}
          </h2>
          <EstadoLista carregando={pend.carregando} erro={pend.erro} vazio={!pend.dados?.length} vazioTexto="Nenhuma leitura pendente. Tudo em dia.">
            <ul className="divide-y divide-borda">
              {pend.dados?.map((p) => (
                <li key={p.leitura_id}>
                  <Link href={`/ler/${p.leitura_id}`} className="flex items-center gap-3 py-2 hover:bg-marca-clara/40">
                    {p.atrasada ? <AlertTriangle size={16} className="text-perigo" /> : <BookOpenCheck size={16} className="text-destaque" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.titulo}</span>
                      <span className="text-xs text-suave">{p.codigo}{p.versao ? ` · versão ${p.versao}` : ""} · prazo {fmtData(p.prazo)}</span>
                    </span>
                    <ChevronRight size={16} className="text-suave" />
                  </Link>
                </li>
              ))}
            </ul>
          </EstadoLista>
        </section>
        <section className="cartao">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-marca"><Megaphone size={18} />Comunicados recentes</h2>
          <EstadoLista carregando={com.carregando} erro={com.erro} vazio={!com.dados?.length} vazioTexto="Ainda não há comunicados.">
            <ul className="divide-y divide-borda">
              {com.dados?.map((c) => (
                <li key={c.id}>
                  <Link href={`/comunicados/${c.id}`} className="flex items-center gap-3 py-2 hover:bg-marca-clara/40">
                    <Megaphone size={16} className={c.urgencia === "urgente" ? "text-perigo" : "text-marca"} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.titulo}</span>
                      <span className="text-xs text-suave">{c.codigo} · {fmtData(c.publicado_em)}</span>
                    </span>
                    {c.urgencia === "urgente" && <Chip tom="vermelho">Urgente</Chip>}
                    {c.destaque && <Chip tom="azul">Destaque</Chip>}
                  </Link>
                </li>
              ))}
            </ul>
          </EstadoLista>
          <Link href="/comunicados" className="btn-acao mt-2">Ver todos <ChevronRight size={14} /></Link>
        </section>
      </div>
    </>
  );
}
