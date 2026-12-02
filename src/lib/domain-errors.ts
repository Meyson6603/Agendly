export class BookingUnavailableError extends Error {
  constructor() {
    super("Esse horário acabou de ser reservado. Escolha outro horário.");
    this.name = "BookingUnavailableError";
  }
}

export class PaymentConfigurationError extends Error {
  constructor(message = "Os pagamentos ainda não estão configurados.") {
    super(message);
    this.name = "PaymentConfigurationError";
  }
}

export class PaymentAccountNotReadyError extends Error {
  constructor() {
    super("A empresa ainda não concluiu a ativação dos recebimentos.");
    this.name = "PaymentAccountNotReadyError";
  }
}

export class MercadoPagoAccountConflictError extends Error {
  constructor() {
    super("A empresa já está vinculada a outra conta Mercado Pago.");
    this.name = "MercadoPagoAccountConflictError";
  }
}

export class BusinessSignupConflictError extends Error {
  constructor(
    readonly field: "email" | "slug",
    message: string,
  ) {
    super(message);
    this.name = "BusinessSignupConflictError";
  }
}

export class BusinessSignupProcessingError extends Error {
  constructor(readonly sessionId: string) {
    super(
      "A confirmação do pagamento está em andamento. Aguarde antes de tentar novamente.",
    );
    this.name = "BusinessSignupProcessingError";
  }
}

export class BusinessSignupCheckoutStartingError extends Error {
  constructor() {
    super(
      "Seu checkout está sendo preparado. Aguarde alguns instantes e tente novamente.",
    );
    this.name = "BusinessSignupCheckoutStartingError";
  }
}

export class BusinessPlanLimitError extends Error {
  constructor(maxProfessionals: number) {
    super(`Seu plano permite até ${maxProfessionals} profissionais ativos.`);
    this.name = "BusinessPlanLimitError";
  }
}

export class BusinessSubscriptionInactiveError extends Error {
  constructor() {
    super("Regularize sua assinatura para adicionar profissionais.");
    this.name = "BusinessSubscriptionInactiveError";
  }
}
