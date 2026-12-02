export class MercadoPagoApiError extends Error {
  constructor(readonly status: number) {
    super(`A solicitação ao Mercado Pago falhou (HTTP ${status}).`);
    this.name = "MercadoPagoApiError";
  }
}

async function request(path: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(`https://api.mercadopago.com${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new MercadoPagoApiError(response.status);
    }
    throw new Error("O Mercado Pago retornou uma resposta inválida.");
  }

  if (!response.ok) {
    throw new MercadoPagoApiError(response.status);
  }
  return payload;
}

export function mercadoPagoApiRequest(
  path: string,
  accessToken: string,
  options: { method?: string; body?: unknown; idempotencyKey?: string } = {},
): Promise<unknown> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
  };
  if (options.idempotencyKey) {
    headers["X-Idempotency-Key"] = options.idempotencyKey;
  }

  return request(path, {
    method: options.method ?? "GET",
    headers,
    ...(options.body === undefined
      ? {}
      : { body: JSON.stringify(options.body) }),
  });
}

export function mercadoPagoOAuthRequest(body: unknown): Promise<unknown> {
  return request("/oauth/token", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
