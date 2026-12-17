// Comparação de segredo em tempo constante (evita descobrir o segredo pelo tempo de resposta).
import "server-only";
import { timingSafeEqual } from "node:crypto";
export function segredoConfere(recebido: string | null, esperado: string): boolean {
  const a = Buffer.from(recebido ?? ""), b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
