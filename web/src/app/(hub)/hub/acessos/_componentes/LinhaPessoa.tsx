// Linha da tabela de Pessoas e acessos: perfil, ferramentas, situação da conta e ações de uma pessoa.
"use client";

import { useState } from "react";
import { PAPEIS } from "@/dominios/organizacao/tipos";
import { PAPEIS_APP } from "@/dominios/acessos/tipos";
import type { Membro } from "@/dominios/organizacao/tipos";
import type { PapelApp } from "@/dominios/acessos/tipos";
import { fmtDataHora } from "@/lib/formato/datas";
import type { Acesso, Conta, Perfil } from "@/dominios/acessos/tipos";
import { ADMIN, COR_NIVEL, ICONE_NIVEL } from "./niveis";
import { Chips, SeloNivel } from "./Chips";
import { Icone } from "@/components/ui/Icone";
import { AREAS_LEDGRA, GESTOR_COFRE, MODULOS_LEDGRA } from "@/dominios/ledgraModulos/modulos";

export function LinhaPessoa({
  m,
  perfis,
  ferramentas,
  acessos,
  ledgra,
  conta,
  aoVincular,
  aoDefinir,
  aoSenha,
  aoEditar,
  aoInativar,
  aoTransferir,
  souEu,
}: {
  m: Membro;
  perfis: Perfil[];
  ferramentas: { slug: string; nome: string }[];
  acessos: Acesso[];
  /** Módulos do Ledgra marcados para a pessoa (130). */
  ledgra: string[];
  conta?: Conta;
  aoVincular: (perfil: string) => void;
  aoDefinir: (app: string, valor: string) => void;
  /** Gera senha provisória (pendente: primeiro acesso; ativa: redefinir a senha esquecida). */
  aoSenha: () => void;
  aoEditar: () => void;
  aoInativar: (pendente: boolean) => void;
  aoTransferir: () => void;
  souEu: boolean;
}) {
  const [ajustar, setAjustar] = useState(false);
  const admin = m.papel === "admin";
  const atuais = Object.fromEntries(acessos.map((a) => [a.app, a.papel])) as Record<string, PapelApp>;
  return (
    <tr className="align-top">
      <td>
        <div className="font-medium">{m.nome}</div>
        <div className="text-xs text-neutral-500">
          {PAPEIS.find((p) => p.id === m.papel)?.nome} · {m.email}
        </div>
      </td>
      <td>
        {souEu ? (
          <span className="chip bg-[var(--marca)] text-[var(--destaque)]" title="Você não pode mudar o seu próprio perfil">
            Administrador (você)
          </span>
        ) : (
          <select
            className={`entrada !min-h-8 !py-1 text-sm ${admin ? "font-semibold text-[var(--marca)]" : ""}`}
            value={admin ? ADMIN : (m.perfil_id ?? "")}
            onChange={(e) => aoVincular(e.target.value)}
            aria-label={`Perfil de ${m.nome}`}
          >
            <option value={ADMIN}>Administrador (acesso total)</option>
            {!admin && <option value="">Manual (sem perfil)</option>}
            {perfis.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        )}
      </td>
      <td>
        {admin ? (
          <div className="flex items-center gap-2">
            <SeloNivel nivel="gerir" />
            <span className="text-xs font-medium text-neutral-700">Todas as ferramentas</span>
          </div>
        ) : (
          <>
            <Chips apps={atuais} ferramentas={ferramentas} />
            {atuais.ledgra_modulos && (
              <div className="mt-2 flex items-start gap-1.5 rounded-md bg-[var(--fundo)] px-2 py-1 text-xs text-[var(--texto-suave)]">
                <Icone nome="grade" className="mt-px h-3.5 w-3.5 shrink-0" />
                <span>
                  <span className="font-medium text-neutral-700">Módulos do Ledgra:</span>{" "}
                  {MODULOS_LEDGRA.some((x) => ledgra.includes(x.chave)) ? (
                    [
                      ...MODULOS_LEDGRA.filter((x) => ledgra.includes(x.chave)).map((x) =>
                        x.chave === "cofre" && ledgra.includes(GESTOR_COFRE) ? "Cofre (gestor)" : x.nome.replace("Ledgra ", ""),
                      ),
                      ...AREAS_LEDGRA.filter((a) => ledgra.includes(a.chave)).map((a) => a.nome),
                    ].join(", ")
                  ) : (
                    <span className="text-amber-800">nenhum marcado (escolha em Editar)</span>
                  )}
                </span>
              </div>
            )}
            {!m.perfil_id && (
              <button className="btn-link mt-2 inline-flex items-center gap-1 text-xs" onClick={() => setAjustar((x) => !x)}>
                <Icone nome={ajustar ? "fechar" : "editar"} className="h-3.5 w-3.5" />
                {ajustar ? "Fechar ajuste" : "Ajustar manualmente"}
              </button>
            )}
            {ajustar && !m.perfil_id && (
              <div className="mt-2 grid gap-x-4 gap-y-1.5 rounded-md border border-[var(--borda)] p-2 xl:grid-cols-2">
                {ferramentas.map((f) => (
                  <div key={f.slug} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate" title={f.nome}>
                      {f.nome}
                    </span>
                    <div className="inline-flex shrink-0 overflow-hidden rounded-md border border-[var(--borda)]" role="radiogroup" aria-label={`Nível em ${f.nome}`}>
                      {[{ id: "", nome: "Sem" }, ...PAPEIS_APP].map((p) => {
                        const ativo = (atuais[f.slug] ?? "") === p.id;
                        const cor = p.id && ativo ? COR_NIVEL[p.id as PapelApp] : ativo ? "bg-neutral-200 text-neutral-700" : "text-neutral-500 hover:bg-neutral-50";
                        return (
                          <button
                            key={p.id || "sem"}
                            type="button"
                            role="radio"
                            aria-checked={ativo}
                            className={`inline-flex items-center gap-1 border-l border-[var(--borda)] px-1.5 py-0.5 first:border-l-0 ${cor} ${ativo ? "font-semibold" : ""}`}
                            onClick={() => !ativo && aoDefinir(f.slug, p.id)}
                            title={"ajuda" in p ? `${p.nome}: ${p.ajuda}` : "Sem acesso"}
                          >
                            {p.id && <Icone nome={ICONE_NIVEL[p.id as PapelApp]} className="h-3 w-3" />}
                            {p.nome}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </td>
      <td className="whitespace-nowrap text-xs">
        {!conta ? (
          "—"
        ) : conta.confirmado ? (
          <span className="text-neutral-600" title="Último acesso">
            {conta.ultimo_acesso ? fmtDataHora(conta.ultimo_acesso) : "ativa"}
          </span>
        ) : (
          <div className="space-y-1">
            <span className="chip bg-amber-50 text-amber-900">Aguardando criar a senha</span>
            <button className="btn-link block" onClick={aoSenha}>
              Gerar senha provisória
            </button>
          </div>
        )}
      </td>
      <td className="whitespace-nowrap">
        <div className="flex flex-col items-start gap-1.5 text-sm">
          <button className="btn-link inline-flex items-center gap-1.5" onClick={aoEditar}>
            <Icone nome="editar" className="h-4 w-4" />
            Editar
          </button>
          <button
            className="btn-link inline-flex items-center gap-1.5"
            onClick={aoTransferir}
            title="Passar tarefas, carteira e demais itens em aberto para outra pessoa"
          >
            <Icone nome="transferir" className="h-4 w-4" />
            Transferir
          </button>
          {!souEu && conta?.confirmado && (
            <button
              className="btn-link inline-flex items-center gap-1.5"
              onClick={aoSenha}
              title="Gera uma senha provisória para a pessoa que esqueceu a dela"
            >
              <Icone nome="cadeado" className="h-4 w-4" />
              Redefinir senha
            </button>
          )}
          {!souEu && (
            <button
              className="btn-link inline-flex items-center gap-1.5 !text-[var(--perigo)]"
              onClick={() => aoInativar(!!conta && !conta.confirmado)}
            >
              <Icone nome="cancelar" className="h-4 w-4" />
              {conta && !conta.confirmado ? "Cancelar convite" : "Inativar"}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
