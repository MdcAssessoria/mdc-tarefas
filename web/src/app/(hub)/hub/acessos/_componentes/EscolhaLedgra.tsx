// Quais módulos do Ledgra (XML, Auditor, Legislação…) a pessoa abre pelo HUB (130). Aparece na janela Editar quando
// a pessoa tem a ferramenta Módulos do Ledgra; grava por hub_ledgra_definir junto com o salvar da janela.
"use client";

import { MODULOS_LEDGRA } from "@/dominios/ledgraModulos/modulos";
import { Icone } from "@/components/ui/Icone";

export function EscolhaLedgra({ valor, aoMudar }: { valor: string[]; aoMudar: (v: string[]) => void }) {
  const todos = valor.length === MODULOS_LEDGRA.length;
  const alternar = (chave: string) =>
    aoMudar(valor.includes(chave) ? valor.filter((x) => x !== chave) : [...valor, chave]);
  return (
    <fieldset className="space-y-2 rounded-lg border border-[var(--borda)] p-3">
      <legend className="px-1 text-sm font-medium text-[var(--texto)]">
        Módulos do Ledgra que a pessoa abre ({valor.length} de {MODULOS_LEDGRA.length})
      </legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--texto-suave)]">
          Só os marcados aparecem na tela Módulos do Ledgra. No Ledgra, o mesmo e-mail precisa ter o módulo liberado.
        </p>
        <button type="button" className="btn text-xs" onClick={() => aoMudar(todos ? [] : MODULOS_LEDGRA.map((m) => m.chave))}>
          <Icone nome={todos ? "cancelar" : "check"} className="h-4 w-4" />
          {todos ? "Desmarcar todos" : "Marcar todos"}
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {MODULOS_LEDGRA.map((m) => {
          const marcado = valor.includes(m.chave);
          return (
            <button
              key={m.chave}
              type="button"
              role="checkbox"
              aria-checked={marcado}
              onClick={() => alternar(m.chave)}
              className={`flex min-h-11 items-center gap-2 rounded-md border px-3 py-2 text-left text-sm ${
                marcado ? "border-[var(--marca)] bg-[var(--fundo)] font-medium text-[var(--texto)]" : "border-[var(--borda)] bg-white text-neutral-600"
              }`}
            >
              <Icone nome={marcado ? "check" : m.icone} className="h-4 w-4 shrink-0" />
              {m.nome.replace("Ledgra ", "")}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
