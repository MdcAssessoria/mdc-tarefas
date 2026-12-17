// Passe de entrada: o servidor do sistema de origem (HUB, EXato, Ledgra) assina um JWT curto (ES256) dizendo quem é a
// pessoa; a intranet confere a assinatura com a chave pública cadastrada e abre a sessão sem pedir senha.
// Aqui ficam só as regras puras do conteúdo; a conferência da assinatura está em app/api/entrar/route.ts.

export const PAPEIS = ["leitor", "gestor", "diretoria", "admin"] as const;
export type Papel = (typeof PAPEIS)[number];

export interface DadosPasse {
  sistema: string;
  jti: string;
  expiraEm: Date;
  contaExterna: string;
  contaNome: string;
  idExterno: string;
  nome: string;
  email: string;
  setor: string | null;
  cargo: string | null;
  papel: Papel;
}

/** Validade máxima de um passe (segundos). O sistema de origem gera um novo a cada clique em "Intranet". */
export const VALIDADE_MAXIMA = 300;

const texto = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

/** Confere e normaliza as informações do passe (já com a assinatura conferida). Lança erro em português. */
export function lerPasse(claims: Record<string, unknown>, agoraSeg: number): DadosPasse {
  const sistema = texto(claims.iss, 30);
  if (!sistema || !/^[a-z0-9-]{2,30}$/.test(sistema)) throw new Error("Passe sem o sistema de origem.");
  if (claims.aud !== "conecta") throw new Error("Este passe não é para a intranet.");
  const exp = Number(claims.exp), iat = Number(claims.iat);
  if (!Number.isFinite(exp) || exp <= agoraSeg) throw new Error("O link de entrada venceu. Abra a intranet de novo pelo sistema.");
  if (!Number.isFinite(iat) || exp - iat > VALIDADE_MAXIMA || iat > agoraSeg + 60) throw new Error("Passe com validade inválida.");
  const jti = texto(claims.jti, 80);
  const contaExterna = texto(claims.conta, 80);
  const idExterno = texto(claims.sub, 80);
  const email = texto(claims.email, 200)?.toLowerCase() ?? null;
  const nome = texto(claims.nome, 120);
  if (!jti || !contaExterna || !idExterno || !nome) throw new Error("Passe incompleto.");
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Passe sem e-mail válido.");
  const papel = (texto(claims.papel, 20) ?? "leitor") as Papel;
  if (!PAPEIS.includes(papel)) throw new Error("Papel inválido no passe.");
  return {
    sistema, jti, expiraEm: new Date(exp * 1000), contaExterna, contaNome: texto(claims.conta_nome, 120) ?? "Empresa",
    idExterno, nome, email, setor: texto(claims.setor, 60), cargo: texto(claims.cargo, 80), papel,
  };
}
