// Quem está logado (pessoa, papel, setor, funções e conta em uso), lido de minha_sessao() no banco.
"use client";
import { createContext, useContext } from "react";

export interface Sessao {
  pessoa_id: string;
  nome: string;
  email: string;
  papel: "leitor" | "gestor" | "diretoria" | "admin";
  setor_id: string | null;
  setor: string | null;
  conta_id: string;
  conta: string;
  biblioteca_completa: boolean;
  funcoes: { id: string; nome: string }[];
  contas: { id: string; nome: string }[];
}

export const ContextoSessao = createContext<Sessao | null>(null);
export function useSessao(): Sessao {
  const s = useContext(ContextoSessao);
  if (!s) throw new Error("Sessão não carregada.");
  return s;
}
export const ehDiretoria = (s: Sessao) => s.papel === "diretoria" || s.papel === "admin";
export const publica = (s: Sessao) => s.papel !== "leitor";
