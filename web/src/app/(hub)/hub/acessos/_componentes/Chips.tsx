// Ferramentas liberadas para uma pessoa ou perfil, agrupadas por nível (Gerir, Operar, Ver):
// uma linha por nível, com o selo do nível à esquerda e só o nome das ferramentas ao lado.
"use client";

import type { PapelApp } from "@/dominios/acessos/tipos";
import { Icone } from "@/components/ui/Icone";
import { COR_NIVEL, ICONE_NIVEL, ORDEM_NIVEL, nomeNivel } from "./niveis";

export function Chips({ apps, ferramentas }: { apps: Record<string, PapelApp>; ferramentas: { slug: string; nome: string }[] }) {
  const itens = ferramentas.filter((f) => apps[f.slug]);
  if (!itens.length) return <span className="text-xs text-neutral-400">nenhuma ferramenta</span>;
  return (
    <div className="space-y-1.5">
      {ORDEM_NIVEL.map((nivel) => {
        const doNivel = itens.filter((f) => apps[f.slug] === nivel);
        if (!doNivel.length) return null;
        return (
          <div key={nivel} className="flex items-start gap-2">
            <SeloNivel nivel={nivel} />
            <div className="flex flex-wrap gap-1">
              {doNivel.map((f) => (
                <span
                  key={f.slug}
                  className="rounded-md border border-[var(--borda)] bg-[var(--superficie)] px-1.5 py-0.5 text-xs text-neutral-700"
                  title={`${f.nome}: ${nomeNivel(nivel)}`}
                >
                  {f.nome}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Selo do nível (ícone + nome), com largura fixa para as linhas ficarem alinhadas. */
export function SeloNivel({ nivel }: { nivel: PapelApp }) {
  return (
    <span className={`chip inline-flex w-[5.25rem] shrink-0 items-center gap-1 !text-xs font-semibold ${COR_NIVEL[nivel]}`}>
      <Icone nome={ICONE_NIVEL[nivel]} className="h-3.5 w-3.5" />
      {nomeNivel(nivel)}
    </span>
  );
}

/** Legenda dos níveis, mostrada acima da tabela. */
export function LegendaNiveis({ ajuda }: { ajuda: Record<PapelApp, string> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--texto-suave)]">
      {ORDEM_NIVEL.map((n) => (
        <span key={n} className="inline-flex items-center gap-1.5">
          <SeloNivel nivel={n} />
          {ajuda[n]}
        </span>
      ))}
    </div>
  );
}
