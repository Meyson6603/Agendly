import Link from "next/link";

type PaymentConnectFormProps = {
  connected: boolean;
  message: string | null;
  paymentsConfigured: boolean;
  ready: boolean;
};

export function PaymentConnectForm({
  connected,
  message,
  paymentsConfigured,
  ready,
}: PaymentConnectFormProps) {
  return (
    <div className="payment-connect-form">
      <div>
        <strong>
          {ready
            ? "Conta Mercado Pago conectada"
            : "Conecte a conta Mercado Pago da empresa"}
        </strong>
        <p>
          Os clientes poderão pagar por Pix e cartão. O Mercado Pago processa o
          pagamento diretamente na conta autorizada pela empresa.
        </p>
      </div>
      {message && (
        <p aria-live="polite" className="workspace-message" role="status">
          {message}
        </p>
      )}
      {!paymentsConfigured ? (
        <p aria-live="polite" className="workspace-muted" role="status">
          O recebimento ainda não está configurado pelo Agendly.
        </p>
      ) : !connected ? (
        <Link className="button button-primary" href="/api/mercado-pago/connect">
          Conectar Mercado Pago
        </Link>
      ) : (
        <div>
          <p className="workspace-muted">
            Reautorize a mesma conta se o acesso for revogado. A empresa não pode
            trocar de conta enquanto houver pagamentos vinculados.
          </p>
          <Link className="button button-outline" href="/api/mercado-pago/connect">
            Reconectar Mercado Pago
          </Link>
        </div>
      )}
    </div>
  );
}
