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
