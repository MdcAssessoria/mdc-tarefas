// Entrada pelo sistema de origem: o HUB, o EXato ou o Ledgra abrem /entrar#passe=<jwt>. O passe vai no "#" (não
// passa pelos registros do servidor), é trocado por uma sessão e a pessoa cai na tela inicial.
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Mensagem } from "@/components/ui";

export default function Entrar() {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    const passe = new URLSearchParams(window.location.hash.slice(1)).get("passe");
    history.replaceState(null, "", "/entrar"); // tira o passe da barra de endereço
    (async () => {
      if (!passe) return setErro("Link de entrada incompleto. Abra a intranet pelo sistema da sua empresa.");
      const r = await fetch("/api/entrar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ passe }) });
      const corpo = (await r.json().catch(() => ({}))) as { token_hash?: string; erro?: string };
      if (!r.ok || !corpo.token_hash) return setErro(corpo.erro ?? "Não foi possível entrar.");
      const { error } = await supabase().auth.verifyOtp({ token_hash: corpo.token_hash, type: "magiclink" });
      if (error) return setErro("Não foi possível abrir a sessão. Tente de novo pelo sistema.");
      router.replace("/");
    })().catch(() => setErro("Sem conexão com o servidor. Tente de novo."));
  }, [router]);
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="cartao w-full max-w-sm text-center">
        <img src="/conecta.svg" alt="" className="mx-auto mb-3 h-12 w-12" />
        {erro ? <Mensagem tipo="erro">{erro}</Mensagem> : <p className="text-sm text-suave">Entrando na intranet…</p>}
      </div>
    </div>
  );
}
