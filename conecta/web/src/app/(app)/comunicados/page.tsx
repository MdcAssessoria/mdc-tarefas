// Mural de comunicados: lista com busca, filtros por situação e Excel/PDF. Diretoria e gestores escrevem.
"use client";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Megaphone, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { exigir, useConsulta } from "@/lib/useConsulta";
import { fmtData } from "@/lib/formato";
import { BarraLista, Cabecalho, Chip, EstadoLista, contem } from "@/components/ui";
import { publica, useSessao } from "@/components/sessao";

interface Linha { id: string; codigo: string | null; titulo: string; urgencia: string; destaque: boolean; situacao: string;
  publicado_em: string | null; criado_em: string; exige_ciencia: boolean; prazo: string | null; valido_ate: string | null }
const SIT: Record<string, ["verde" | "cinza" | "vermelho", string]> = { publicado: ["verde", "Publicado"], rascunho: ["cinza", "Rascunho"], retirado: ["vermelho", "Retirado"] };

export default function Comunicados() {
  const s = useSessao();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("publicado");
  const { dados, erro, carregando } = useConsulta(useCallback(async () => exigir(await supabase().from("comunicados")
    .select("id, codigo, titulo, urgencia, destaque, situacao, publicado_em, criado_em, exige_ciencia, prazo, valido_ate")
    .order("criado_em", { ascending: false })) as Linha[], []));
  const linhas = useMemo(() => (dados ?? []).filter((l) => (filtro === "todos" || l.situacao === filtro) && (contem(l.titulo, busca) || contem(l.codigo, busca))), [dados, filtro, busca]);

  return (
    <>
      <Cabecalho icone={<Megaphone size={20} />} titulo="Comunicados" sub="Avisos da diretoria e dos gestores"
        acoes={publica(s) && <Link href="/comunicados/editar" className="btn-primario"><Plus size={16} />Novo comunicado</Link>} />
      <BarraLista busca={busca} aoBuscar={setBusca} nome="comunicados" titulo="Comunicados" linhas={linhas}
        colunas={[{ titulo: "Número", valor: (l) => l.codigo ?? "rascunho", largura: 16 }, { titulo: "Título", valor: (l) => l.titulo, largura: 50 },
          { titulo: "Situação", valor: (l) => SIT[l.situacao]?.[1], largura: 14 }, { titulo: "Publicado em", valor: (l) => fmtData(l.publicado_em), largura: 14 },
          { titulo: "Ciência até", valor: (l) => (l.exige_ciencia ? fmtData(l.prazo) : ""), largura: 14 }]}
        filtros={<select className="entrada w-auto" value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Situação">
          <option value="publicado">Publicados</option>{publica(s) && <option value="rascunho">Rascunhos</option>}
          <option value="retirado">Retirados</option><option value="todos">Todos</option></select>} />
      <EstadoLista carregando={carregando} erro={erro} vazio={!linhas.length}
        vazioTexto={filtro === "publicado" ? "Nenhum comunicado publicado ainda." : "Nada nesta situação."}
        vazioAcao={publica(s) && <Link href="/comunicados/editar" className="btn"><Plus size={14} />Escrever o primeiro</Link>}>
        <div className="grid gap-3 sm:grid-cols-2">
          {linhas.map((l) => (
            <Link key={l.id} href={l.situacao === "rascunho" ? `/comunicados/editar?id=${l.id}` : `/comunicados/${l.id}`}
              className={`cartao block hover:border-marca ${l.destaque ? "border-l-4 border-l-destaque" : ""}`}>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <Chip tom={SIT[l.situacao][0]}>{SIT[l.situacao][1]}</Chip>
                {l.urgencia === "urgente" && <Chip tom="vermelho">Urgente</Chip>}
                {l.exige_ciencia && <Chip tom="ambar">Ciência até {fmtData(l.prazo)}</Chip>}
              </div>
              <p className="font-medium">{l.titulo}</p>
              <p className="text-xs text-suave">{l.codigo ?? "Rascunho"} · {fmtData(l.publicado_em ?? l.criado_em)}</p>
            </Link>
          ))}
        </div>
      </EstadoLista>
    </>
  );
}
