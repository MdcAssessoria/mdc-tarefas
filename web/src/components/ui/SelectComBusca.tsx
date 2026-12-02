// Campo de escolha com busca: a pessoa digita parte do nome (ou CNPJ, código do Domínio) e a lista filtra na hora.
// Guarda só o valor (id). Setas sobem e descem, Enter escolhe, Esc fecha; achou uma só opção = Enter já escolhe.
// Opções "fixas" (ex.: "Empresa ainda não cadastrada no HUB") aparecem sempre no topo. Filtro em lib/filtroOpcoes.ts.
"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icone } from "@/components/ui/Icone";
import { filtrarOpcoes, type OpcaoBusca } from "@/lib/filtroOpcoes";

export type { OpcaoBusca } from "@/lib/filtroOpcoes";

const MAXIMO = 200;

export function SelectComBusca({
  opcoes,
  valor,
  aoMudar,
  fixas = [],
  placeholder = "Digite para buscar…",
  required,
  disabled,
  ariaLabel,
  destacarVazio,
}: {
  opcoes: OpcaoBusca[];
  valor: string;
  aoMudar: (valor: string) => void;
  fixas?: OpcaoBusca[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  /** Contorno de aviso enquanto nada foi escolhido. */
  destacarVazio?: boolean;
}) {
  const idLista = useId();
  const ref = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [marcado, setMarcado] = useState(0);

  const escolhida = [...fixas, ...opcoes].find((o) => o.valor === valor);
  const visiveis = useMemo(() => {
    const achadas = filtrarOpcoes(opcoes, busca);
    return [...(busca.trim() ? filtrarOpcoes(fixas, busca) : fixas), ...achadas];
  }, [opcoes, fixas, busca]);
  const mostradas = visiveis.slice(0, MAXIMO);

  // Obrigatório sem escolha: o formulário não salva e o navegador mostra o aviso no campo.
  useEffect(() => {
    entrada.current?.setCustomValidity(required && !valor ? "Escolha uma opção da lista." : "");
  }, [required, valor]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) fechar();
    };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);

  function fechar() {
    setAberto(false);
    setBusca("");
    setMarcado(0);
  }

  function escolher(o: OpcaoBusca) {
    aoMudar(o.valor);
    fechar();
    entrada.current?.blur();
  }

  function tecla(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAberto(true);
      setMarcado((m) => Math.min(m + 1, mostradas.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setMarcado((m) => Math.max(m - 1, 0));
    } else if (e.key === "Enter") {
      if (!aberto) return;
      e.preventDefault();
      const o = mostradas[marcado];
      if (o) escolher(o);
    } else if (e.key === "Escape" && aberto) {
      e.preventDefault();
      e.stopPropagation();
      fechar();
    }
  }

  return (
    <div className="relative" ref={ref}>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true">
          <Icone nome="busca" className="h-4 w-4" />
        </span>
        <input
          ref={entrada}
          type="text"
          role="combobox"
          aria-expanded={aberto}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          autoComplete="off"
          disabled={disabled}
          required={required}
          className={`entrada w-full !pl-9 !pr-9 ${destacarVazio && !valor ? "!border-amber-400" : ""}`}
          placeholder={escolhida ? escolhida.rotulo : placeholder}
          value={aberto ? busca : (escolhida?.rotulo ?? "")}
          onFocus={() => setAberto(true)}
          onClick={() => setAberto(true)}
          onChange={(e) => {
            setBusca(e.target.value);
            setMarcado(0);
            setAberto(true);
          }}
          onKeyDown={tecla}
        />
        {valor && !disabled ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 hover:text-neutral-700"
            aria-label="Limpar a escolha"
            title="Limpar a escolha"
            onClick={() => {
              aoMudar("");
              setBusca("");
              entrada.current?.focus();
            }}
          >
            <Icone nome="fechar" className="h-4 w-4" />
          </button>
        ) : (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true">
            <Icone nome="chevron-baixo" className="h-4 w-4" />
          </span>
        )}
      </div>
      {aberto && !disabled && (
        <ul
          id={idLista}
          role="listbox"
          className="absolute left-0 z-50 mt-1 max-h-64 w-full min-w-60 overflow-y-auto rounded-xl border border-[var(--borda)] bg-white p-1 shadow-lg"
        >
          {mostradas.map((o, i) => (
            <li
              key={o.valor}
              role="option"
              aria-selected={o.valor === valor}
              className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                i === marcado ? "bg-[var(--fundo)]" : ""
              } ${fixas.some((f) => f.valor === o.valor) ? "font-medium text-[var(--marca)]" : ""}`}
              onMouseEnter={() => setMarcado(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                escolher(o);
              }}
            >
              <span className="w-4 shrink-0 text-[var(--marca)]" aria-hidden="true">
                {o.valor === valor && <Icone nome="check" className="h-4 w-4" />}
              </span>
              <span className="truncate">{o.rotulo}</span>
            </li>
          ))}
          {visiveis.length > MAXIMO && (
            <li className="px-2 py-1.5 text-xs text-neutral-500">
              Mostrando {MAXIMO} de {visiveis.length}. Digite mais letras para achar.
            </li>
          )}
          {visiveis.length === 0 && (
            <li className="px-2 py-1.5 text-sm text-neutral-500">Nada encontrado com “{busca.trim()}”. Confira o nome ou o CNPJ.</li>
          )}
        </ul>
      )}
    </div>
  );
}
