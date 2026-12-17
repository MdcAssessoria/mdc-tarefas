// Visor de PDF dentro da intranet (sem link de download): desenha página a página e avisa quais já passaram pela tela.
"use client";
import { useEffect, useRef, useState } from "react";
import { abrirPdf } from "@/dominios/arquivos/pdf";

export function VisorPdf({ bytes, aoVerPagina }: { bytes: Uint8Array; aoVerPagina?: (n: number) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const alvo = caixa.current;
    if (!alvo) return;
    const obs = new IntersectionObserver((ents) => {
      for (const e of ents) if (e.isIntersecting && e.intersectionRatio >= 0.5) aoVerPagina?.(Number((e.target as HTMLElement).dataset.pagina));
    }, { threshold: [0.5] });
    (async () => {
      const pdf = await abrirPdf(bytes);
      alvo.innerHTML = "";
      const largura = Math.min(alvo.clientWidth || 800, 900);
      for (let n = 1; n <= pdf.numPages && vivo; n++) {
        const pag = await pdf.getPage(n);
        const base = pag.getViewport({ scale: 1 });
        const escala = (largura / base.width) * (window.devicePixelRatio || 1);
        const vp = pag.getViewport({ scale: escala });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        canvas.style.width = "100%";
        canvas.className = "mb-3 rounded border border-borda bg-white shadow-sm";
        canvas.dataset.pagina = String(n);
        canvas.oncontextmenu = (ev) => ev.preventDefault();
        alvo.appendChild(canvas);
        await pag.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
        obs.observe(canvas);
      }
    })().catch(() => vivo && setErro("Não foi possível abrir o PDF."));
    return () => { vivo = false; obs.disconnect(); };
  }, [bytes, aoVerPagina]);
  return erro ? <p className="text-sm text-perigo">{erro}</p> : <div ref={caixa} className="mx-auto max-w-[900px] select-none" />;
}
