// Contratos recorrentes no Ledgra (03/12/2026, decisão do Edvaldo): o HUB fica com as rotinas do escritório; contrato novo
// é cadastrado no Ledgra (Vendas › Contratos). Os contratos já cadastrados aqui seguem para consulta e para as rotinas
// que dependem deles até o financeiro ir ao Ledgra (jan/2027); os da MDC foram trazidos e encerrados aqui (migração 137).
import { Icone } from "@/components/ui/Icone";

export const CONTRATOS_NO_LEDGRA = true;
export const ENDERECO_CONTRATOS_LEDGRA = "https://www.ledgra.com.br/app/vendas/contratos";

/** Faixa no topo da tela Contratos: contrato novo agora é no Ledgra. */
export function AvisoContratosNoLedgra() {
  return (
    <div className="cartao flex flex-wrap items-center gap-3 border-l-4 border-[var(--marca)] p-3 text-sm">
      <div className="flex min-w-[16rem] flex-1 items-start gap-2">
        <Icone nome="info" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--marca)]" />
        <p>
          Os contratos recorrentes agora ficam no <strong>Ledgra</strong> (Vendas › Contratos): contrato novo, reajuste,
          suspensão e a cobrança de cada mês. Os da MDC já foram levados para lá. Aqui fica a consulta do que já existia.
        </p>
      </div>
      <a className="btn" href={ENDERECO_CONTRATOS_LEDGRA} target="_blank" rel="noopener noreferrer">
        <Icone nome="externo" className="h-4 w-4" />
        Abrir no Ledgra
      </a>
    </div>
  );
}
