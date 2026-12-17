// Carrega dados para a tela: { dados, erro, carregando, recarregar }. A função deve vir de useCallback.
"use client";
import { useCallback, useEffect, useState } from "react";
import { traduzirErro } from "./supabase";

export function useConsulta<T>(buscar: () => Promise<T>) {
  const [estado, setEstado] = useState<{ dados: T | null; erro: string | null; carregando: boolean }>({ dados: null, erro: null, carregando: true });
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    let vivo = true;
    buscar().then(
      (dados) => vivo && setEstado({ dados, erro: null, carregando: false }),
      (e) => vivo && setEstado({ dados: null, erro: traduzirErro(e), carregando: false }),
    );
    return () => {
      vivo = false;
    };
  }, [buscar, versao]);
  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  return { ...estado, recarregar };
}

/** Lança o erro do Supabase ou devolve os dados. */
export function exigir<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}
