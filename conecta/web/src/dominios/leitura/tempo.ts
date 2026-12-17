// Tempo mínimo de leitura e controle do "tempo ativo" na tela.
// Espelho de app.tempo_leitura (supabase/migrations/001): o servidor confere o mesmo cálculo na hora da ciência.

/** Segundos mínimos: palavras ÷ palavras por minuto, no mínimo 30 s e 20 s por página. */
export function tempoLeitura(palavras: number, paginas: number, palavrasPorMinuto: number): number {
  const porPalavras = Math.ceil((Math.max(0, palavras) / Math.max(1, palavrasPorMinuto)) * 60);
  return Math.max(30, porPalavras, Math.max(1, paginas) * 20);
}

/** "2 min 05 s" para mostrar o tempo que falta. */
export function textoTempo(segundos: number): string {
  const s = Math.max(0, Math.ceil(segundos));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  return `${m} min ${String(s % 60).padStart(2, "0")} s`;
}

/** Conta palavras de um texto (o que vem do PDF ou do comunicado). */
export function contarPalavras(texto: string): number {
  return texto.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

/**
 * Relógio de leitura ativa: só soma segundos com a aba visível e com alguma ação da pessoa (rolar, clicar, tocar,
 * teclar) nos últimos `pausaApos` segundos. Puro: a tela chama `tique(agora, visivel)` a cada segundo e
 * `interacao(agora)` em cada evento.
 */
export class RelogioLeitura {
  ativos = 0;
  private ultimaInteracao: number;
  private ultimoTique: number;
  constructor(agora: number, private pausaApos = 90) {
    this.ultimaInteracao = agora;
    this.ultimoTique = agora;
  }
  interacao(agora: number) {
    this.ultimaInteracao = agora;
  }
  tique(agora: number, visivel: boolean) {
    const passou = Math.min(5, Math.max(0, (agora - this.ultimoTique) / 1000));
    this.ultimoTique = agora;
    if (visivel && (agora - this.ultimaInteracao) / 1000 <= this.pausaApos) this.ativos += passou;
    return this.ativos;
  }
  get parado() {
    return (this.ultimoTique - this.ultimaInteracao) / 1000 > this.pausaApos;
  }
}
