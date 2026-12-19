// Regras puras da assinatura das demonstrações pela empresa e pelo contador (regra do Edvaldo, 19/12/2026).
// Empresa: e-CPF do sócio no Ledgra Cofre, senão o e-CNPJ da empresa, senão só o contador. Contador: e-CPF com o CRC,
// senão o e-CNPJ do escritório com o CRC do escritório (migração 146).

/** Aviso da assinatura que a função do PDF manda no cabeçalho x-aviso-assinatura (codificado); vazio = nenhum. */
export function lerAviso(bruto: string | null): string | null {
  if (!bruto) return null;
  try {
    return decodeURIComponent(bruto).trim() || null;
  } catch {
    return null;
  }
}
