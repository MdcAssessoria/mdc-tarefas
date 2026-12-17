// Moldura das telas logadas: menu lateral (largura ajustável arrastando a borda; no celular vira gaveta), barra do topo
// "Seção › tela" e carregamento da sessão. Sem sessão, manda para /login.
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Building2, ClipboardCheck, Grid3x3, Home, KeyRound, LogOut, Megaphone, Menu, Network, Users, X } from "lucide-react";
import { ContextoSessao, type Sessao } from "./sessao";
import { supabase, rpc } from "@/lib/supabase";
import { Mensagem } from "./ui";

interface Item { href: string; nome: string; icone: ReactNode; quem?: (s: Sessao) => boolean }
const gestao = (s: Sessao) => s.papel !== "leitor";
const admin = (s: Sessao) => s.papel === "admin";
const MENU: { secao: string; itens: Item[] }[] = [
  { secao: "Intranet", itens: [
    { href: "/", nome: "Início", icone: <Home size={18} /> },
    { href: "/comunicados", nome: "Comunicados", icone: <Megaphone size={18} /> },
    { href: "/biblioteca", nome: "Biblioteca", icone: <BookOpen size={18} /> },
  ] },
  { secao: "Gestão", itens: [
    { href: "/gestao/leituras", nome: "Painel de leitura", icone: <ClipboardCheck size={18} />, quem: gestao },
    { href: "/gestao/matriz", nome: "Matriz função × documento", icone: <Grid3x3 size={18} />, quem: gestao },
  ] },
  { secao: "Administração", itens: [
    { href: "/gestao/setores", nome: "Setores", icone: <Building2 size={18} />, quem: admin },
    { href: "/gestao/funcoes", nome: "Funções e cargos", icone: <Network size={18} />, quem: admin },
    { href: "/gestao/pessoas", nome: "Pessoas", icone: <Users size={18} />, quem: admin },
    { href: "/gestao/sistemas", nome: "Sistemas ligados", icone: <KeyRound size={18} />, quem: admin },
  ] },
];

const LARGURA_PADRAO = 248;
function larguraSalva() {
  try { const n = Number(localStorage.getItem("conecta.menu")); return n >= 64 && n <= 400 ? n : LARGURA_PADRAO; } catch { return LARGURA_PADRAO; }
}

export function Moldura({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [largura, setLargura] = useState(LARGURA_PADRAO);
  const [gaveta, setGaveta] = useState(false);
  const arrastando = useRef(false);
  const rota = usePathname();
  const router = useRouter();

  useEffect(() => {
    let vivo = true;
    void (async () => {
      const { data } = await supabase().auth.getSession();
      if (!data.session) return router.replace("/login");
      try {
        const s = await rpc<Sessao | null>("minha_sessao");
        if (!vivo) return;
        if (!s) setErro("Seu acesso à intranet não está ativo. Abra pelo sistema da empresa ou fale com o administrador.");
        else setSessao(s);
      } catch (e) {
        if (vivo) setErro(e instanceof Error ? e.message : "Não foi possível carregar.");
      }
    })();
    // largura guardada no navegador: lida depois da montagem (o servidor não tem localStorage)
    const t = setTimeout(() => setLargura(larguraSalva()), 0);
    return () => { vivo = false; clearTimeout(t); };
  }, [router]);

  const mover = useCallback((e: PointerEvent) => {
    if (!arrastando.current) return;
    const w = Math.min(400, Math.max(64, e.clientX));
    setLargura(w);
    try { localStorage.setItem("conecta.menu", String(w)); } catch { /* armazenamento bloqueado: só não lembra */ }
  }, []);
  useEffect(() => {
    const soltar = () => (arrastando.current = false);
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    return () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); };
  }, [mover]);

  if (erro) return <div className="mx-auto max-w-lg p-6"><Mensagem tipo="erro">{erro}</Mensagem></div>;
  if (!sessao) return <div className="p-6 text-sm text-suave">Carregando…</div>;

  const recolhido = largura < 120;
  const atual = MENU.flatMap((m) => m.itens.map((i) => ({ ...i, secao: m.secao })))
    .filter((i) => (i.href === "/" ? rota === "/" : rota.startsWith(i.href)))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const menu = (
    <nav className="flex h-full flex-col gap-4 overflow-y-auto p-3">
      <Link href="/" className="flex items-center gap-2 px-1 py-2" onClick={() => setGaveta(false)}>
        <img src="/conecta.svg" alt="" className="h-8 w-8" />
        {!recolhido && <span className="leading-tight"><b className="block text-marca">Ledgra Conecta</b><span className="text-xs text-suave">{sessao.conta}</span></span>}
      </Link>
      {MENU.map((m) => {
        const itens = m.itens.filter((i) => !i.quem || i.quem(sessao));
        if (!itens.length) return null;
        return (
          <div key={m.secao}>
            {!recolhido && <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-suave">{m.secao}</p>}
            {itens.map((i) => {
              const ativo = atual?.href === i.href;
              return (
                <Link key={i.href} href={i.href} title={i.nome} onClick={() => setGaveta(false)}
                  className={`flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${ativo ? "bg-marca text-white" : "text-[var(--texto)] hover:bg-marca-clara"}`}>
                  {i.icone}{!recolhido && i.nome}
                </Link>
              );
            })}
          </div>
        );
      })}
      <div className="mt-auto border-t border-borda pt-3 text-sm">
        {!recolhido && <p className="truncate px-2 font-medium">{sessao.nome}</p>}
        {!recolhido && <p className="truncate px-2 text-xs text-suave">{sessao.setor ?? "Sem setor"} · {sessao.papel}</p>}
        <button className="btn-acao mt-2" onClick={async () => { await supabase().auth.signOut(); router.replace("/login"); }}>
          <LogOut size={14} />{!recolhido && "Sair"}
        </button>
      </div>
    </nav>
  );

  return (
    <ContextoSessao.Provider value={sessao}>
      <div className="flex min-h-screen">
        <aside className="relative hidden shrink-0 border-r border-borda bg-white md:block" style={{ width: largura }}>
          <div className="sticky top-0 h-screen">{menu}</div>
          <div role="separator" aria-label="Arraste para mudar a largura do menu" title="Arraste para ajustar; duplo clique volta ao padrão"
            className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-marca/20"
            onPointerDown={() => (arrastando.current = true)}
            onDoubleClick={() => { setLargura(LARGURA_PADRAO); try { localStorage.removeItem("conecta.menu"); } catch { /* sem armazenamento */ } }} />
        </aside>
        {gaveta && (
          <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setGaveta(false)}>
            <aside className="h-full w-72 bg-white" onClick={(e) => e.stopPropagation()}>{menu}</aside>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-borda bg-white/90 px-4 py-2 backdrop-blur">
            <button className="btn-acao md:hidden" onClick={() => setGaveta(true)} aria-label="Abrir menu">{gaveta ? <X size={18} /> : <Menu size={18} />}</button>
            <p className="text-sm text-suave">{atual ? <>{atual.secao} › <b className="text-[var(--texto)]">{atual.nome}</b></> : "Ledgra Conecta"}</p>
          </header>
          <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
        </div>
      </div>
    </ContextoSessao.Provider>
  );
}
