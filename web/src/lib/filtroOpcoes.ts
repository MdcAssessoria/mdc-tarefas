// Filtro das listas com busca (SelectComBusca): sem acento, sem diferença de maiúsculas, várias palavras
// (todas precisam aparecer, em qualquer ordem) e CNPJ/código achados também só pelos números.
import { semAcento } from "./texto";

export interface OpcaoBusca {
  valor: string;
  rotulo: string;
  /** Texto extra que também é pesquisado (CNPJ, código do Domínio, apelido…), não aparece na lista. */
  extra?: string;
}

const normalizar = (t: string) => semAcento(t).toLowerCase();
const soDigitos = (t: string) => t.replace(/\D/g, "");

/** Opções que casam com a busca. Busca vazia devolve todas. */
export function filtrarOpcoes<T extends OpcaoBusca>(opcoes: T[], busca: string): T[] {
  const palavras = normalizar(busca).split(/\s+/).filter(Boolean);
  if (!palavras.length) return opcoes;
  return opcoes.filter((o) => {
    const alvo = normalizar(`${o.rotulo} ${o.extra ?? ""}`);
    const digitos = soDigitos(alvo);
    return palavras.every((p) => {
      if (alvo.includes(p)) return true;
      // "12.345" ou "12345678": compara só os números (CNPJ digitado com ou sem pontuação).
      const d = soDigitos(p);
      return d.length >= 3 && /^[\d.\-/]+$/.test(p) && digitos.includes(d);
    });
  });
}
