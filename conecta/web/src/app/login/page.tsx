// Entrada direta (empresa que usa a intranet sozinha e o primeiro acesso do administrador): e-mail e senha.
// Quem usa pelo HUB, EXato ou Ledgra entra pelo botão "Intranet" do sistema, sem senha.
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { supabase, rpc, traduzirErro } from "@/lib/supabase";
import { BotaoAcao, Mensagem } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  async function entrar() {
    setErro(null);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password: senha });
    if (error) return setErro("E-mail ou senha não conferem.");
    const s = await rpc("minha_sessao").catch(() => null);
    if (!s) {
      // primeiro acesso do administrador autorizado: cria a intranet da empresa
      try { await rpc("primeiro_acesso_reivindicar"); } catch (e) {
        await supabase().auth.signOut();
        return setErro(traduzirErro(e));
      }
    }
    router.replace("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-marca p-6">
      <form className="cartao w-full max-w-sm space-y-4" onSubmit={(e) => { e.preventDefault(); }}>
        <div className="flex items-center gap-3">
          <img src="/conecta.svg" alt="" className="h-10 w-10" />
          <div><b className="block text-marca">Ledgra Conecta</b><span className="text-xs text-suave">Intranet da empresa</span></div>
        </div>
        <label className="campo"><span>E-mail</span>
          <input className="entrada" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="campo"><span>Senha</span>
          <input className="entrada" type="password" required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
        <BotaoAcao tipo="submit" classe="btn-primario w-full" icone={<LogIn size={16} />} aoClicar={entrar} desabilitado={!email || !senha}>Entrar</BotaoAcao>
        <p className="text-xs text-suave">Usa o HUB, o EXato ou o Ledgra? Entre pelo botão <b>Intranet</b> do sistema, sem senha.</p>
      </form>
    </div>
  );
}
