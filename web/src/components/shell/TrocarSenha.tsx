// "Trocar minha senha" (30/11/2026, pedido do Edvaldo): qualquer pessoa, inclusive o administrador, troca a própria
// senha informando a atual. A janela de Pessoas e acessos não serve para a própria conta (de propósito). A atual é
// conferida num cliente à parte (sem guardar sessão) e só então a senha da sessão aberta é trocada.
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabase, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";
import { Modal } from "@/components/ui/Modal";
import { Aviso } from "@/components/ui/Aviso";
import { CampoSenha } from "@/components/ui/CampoSenha";
import { Icone } from "@/components/ui/Icone";
import { problemaSenhaNova } from "@/lib/senhaProvisoria";

export function TrocarSenha({ aoFechar }: { aoFechar: () => void }) {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [repete, setRepete] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState<{ tom: "erro" | "sucesso"; texto: string } | null>(null);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const problema = problemaSenhaNova(atual, nova, repete);
    if (problema) return setMsg({ tom: "erro", texto: problema });
    setOcupado(true);
    setMsg(null);
    try {
      const { data: s } = await supabase().auth.getUser();
      const email = s.user?.email;
      if (!email) throw new Error("Não achei a sua conta. Saia e entre de novo.");
      const conferir = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "hub-conferir-senha" },
      });
      const { data: ok, error: e1 } = await conferir.auth.signInWithPassword({ email, password: atual });
      if (e1 || ok.user?.id !== s.user?.id) throw new Error("A senha atual não confere.");
      await conferir.auth.signOut({ scope: "local" }).catch(() => undefined);
      const { error: e2 } = await supabase().auth.updateUser({ password: nova });
      if (e2)
        throw new Error(
          /weak|pwned/i.test(e2.message)
            ? "Senha fraca demais. Misture letras, números e símbolos."
            : "Não foi possível trocar a senha agora. Tente de novo.",
        );
      setMsg({ tom: "sucesso", texto: "Senha trocada. Use a nova senha no próximo acesso." });
      setAtual("");
      setNova("");
      setRepete("");
    } catch (erro) {
      setMsg({ tom: "erro", texto: erro instanceof Error ? erro.message : "Não foi possível trocar a senha agora." });
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Modal
      titulo="Trocar minha senha"
      descricao="Informe a senha atual e escolha a nova. Vale para o seu acesso ao HUB."
      aoFechar={() => !ocupado && aoFechar()}
      avisoRodape={msg && <Aviso tom={msg.tom}>{msg.texto}</Aviso>}
      rodape={
        <>
          <button type="button" className="btn" onClick={aoFechar} disabled={ocupado}>
            <Icone nome="voltar" className="h-4 w-4" />
            Voltar
          </button>
          <button type="submit" form="form-trocar-senha" className="btn-primario" disabled={ocupado}>
            <Icone nome="cadeado" className="h-4 w-4" />
            {ocupado ? "Trocando…" : "Trocar senha"}
          </button>
        </>
      }
    >
      <form id="form-trocar-senha" onSubmit={salvar} className="space-y-3">
        <label className="campo">
          <span>Senha atual</span>
          <CampoSenha autoComplete="current-password" value={atual} onChange={(e) => setAtual(e.target.value)} required />
        </label>
        <label className="campo">
          <span>Senha nova (mínimo 8 caracteres)</span>
          <CampoSenha autoComplete="new-password" value={nova} onChange={(e) => setNova(e.target.value)} required />
        </label>
        <label className="campo">
          <span>Repita a senha nova</span>
          <CampoSenha autoComplete="new-password" value={repete} onChange={(e) => setRepete(e.target.value)} required />
        </label>
      </form>
    </Modal>
  );
}
