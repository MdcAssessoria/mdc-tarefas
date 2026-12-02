// Quadro do Ledgra na janela Editar (130, 134): o HUB é o cadastro mestre da Equipe MDC no Ledgra. Três partes:
// 1) os módulos que a pessoa abre pelo HUB; 2) as áreas de trabalho dentro do Ledgra (Contabilidade, Fiscal, DP);
// 3) com o Cofre marcado, o nível (só as senhas dos clientes da carteira ou gestor). Grava por hub_ledgra_definir e
// o salvar da janela avisa o Ledgra (ledgra-equipe).
"use client";

import { AREAS_LEDGRA, GESTOR_COFRE, MODULOS_LEDGRA } from "@/dominios/ledgraModulos/modulos";
import { Icone, type NomeIcone } from "@/components/ui/Icone";

function Opcao({
  marcado,
  icone,
  nome,
  descricao,
  aoClicar,
  papel = "checkbox",
}: {
  marcado: boolean;
  icone: NomeIcone;
  nome: string;
  descricao?: string;
  aoClicar: () => void;
  papel?: "checkbox" | "radio";
}) {
  return (
    <button
      type="button"
      role={papel}
      aria-checked={marcado}
      onClick={aoClicar}
      className={`flex min-h-11 items-start gap-2 rounded-md border px-3 py-2 text-left text-sm ${
        marcado ? "border-[var(--marca)] bg-[var(--fundo)] font-medium text-[var(--texto)]" : "border-[var(--borda)] bg-white text-neutral-600"
      }`}
    >
      <Icone nome={marcado ? "check" : icone} className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0">
        {nome}
        {descricao && <span className="block text-xs font-normal text-[var(--texto-suave)]">{descricao}</span>}
      </span>
    </button>
  );
}

export function EscolhaLedgra({ valor, aoMudar }: { valor: string[]; aoMudar: (v: string[]) => void }) {
  const modulos = MODULOS_LEDGRA.filter((m) => valor.includes(m.chave)).length;
  const todos = modulos === MODULOS_LEDGRA.length;
  const tem = (chave: string) => valor.includes(chave);
  const alternar = (chave: string) => {
    let novo = tem(chave) ? valor.filter((x) => x !== chave) : [...valor, chave];
    if (chave === "cofre" && !novo.includes("cofre")) novo = novo.filter((x) => x !== GESTOR_COFRE);
    aoMudar(novo);
  };
  const marcarTodos = () => {
    const resto = valor.filter((x) => !MODULOS_LEDGRA.some((m) => m.chave === x));
    aoMudar(todos ? resto.filter((x) => x !== GESTOR_COFRE) : [...resto, ...MODULOS_LEDGRA.map((m) => m.chave)]);
  };
  const gestor = tem(GESTOR_COFRE);
  const nivelCofre = (serGestor: boolean) =>
    aoMudar(serGestor ? [...valor.filter((x) => x !== GESTOR_COFRE), GESTOR_COFRE] : valor.filter((x) => x !== GESTOR_COFRE));

  return (
    <fieldset className="space-y-4 rounded-lg border border-[var(--borda)] p-3">
      <legend className="px-1 text-sm font-medium text-[var(--texto)]">Ledgra ({modulos} de {MODULOS_LEDGRA.length} módulos)</legend>
      <p className="text-xs text-[var(--texto-suave)]">
        O HUB manda no acesso da equipe ao Ledgra: ao salvar, o Ledgra recebe o que está marcado aqui. As empresas que a pessoa atende (a
        carteira) continuam em Equipe MDC, no Ledgra.
      </p>

      <section className="space-y-2" aria-label="Módulos que a pessoa abre">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-[var(--texto)]">Módulos que a pessoa abre</h3>
          <button type="button" className="btn text-xs" onClick={marcarTodos}>
            <Icone nome={todos ? "cancelar" : "check"} className="h-4 w-4" />
            {todos ? "Desmarcar todos" : "Marcar todos"}
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {MODULOS_LEDGRA.map((m) => (
            <Opcao key={m.chave} marcado={tem(m.chave)} icone={m.icone} nome={m.nome.replace("Ledgra ", "")} aoClicar={() => alternar(m.chave)} />
          ))}
        </div>
      </section>

      {tem("cofre") && (
        <section className="space-y-2" aria-label="Senhas do Cofre">
          <h3 className="text-sm font-medium text-[var(--texto)]">Senhas do Cofre</h3>
          <div role="radiogroup" aria-label="Nível no Cofre" className="grid gap-2 sm:grid-cols-2">
            <Opcao
              papel="radio"
              marcado={!gestor}
              icone="pessoas"
              nome="Só dos clientes da carteira"
              descricao="Vê as senhas das empresas que atende; cada senha aberta fica registrada."
              aoClicar={() => nivelCofre(false)}
            />
            <Opcao
              papel="radio"
              marcado={gestor}
              icone="escudo"
              nome="Gestor do Cofre"
              descricao="Vê todas as senhas e libera senhas para os outros."
              aoClicar={() => nivelCofre(true)}
            />
          </div>
        </section>
      )}

      <section className="space-y-2" aria-label="Trabalho dentro do Ledgra">
        <h3 className="text-sm font-medium text-[var(--texto)]">Trabalho dentro do Ledgra</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {AREAS_LEDGRA.map((a) => (
            <Opcao key={a.chave} marcado={tem(a.chave)} icone={a.icone} nome={a.nome} descricao={a.descricao} aoClicar={() => alternar(a.chave)} />
          ))}
        </div>
      </section>
    </fieldset>
  );
}
