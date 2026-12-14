import "server-only";

export type NexusPagTransaction = {
  id: string;
  txid?: string;
  external_id?: string | null;
  amount: number;
  status: string;
  pix_copia_cola?: string;
  qr_code_base64?: string | null;
  expires_at?: string | null;
};

export class NexusPagError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "NexusPagError";
  }
}

function getApiKey() {
  const key = process.env.NEXUSPAG_API_KEY;
  if (!key) throw new NexusPagError("NEXUSPAG_API_KEY não está configurada.");
  return key;
}

function retryDelay(attempt: number, retryAfter?: string | null) {
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, 5000);
    const dateDelay = Date.parse(retryAfter) - Date.now();
    if (Number.isFinite(dateDelay) && dateDelay > 0) return Math.min(dateDelay, 5000);
  }
  return Math.min(350 * 2 ** attempt, 5000);
}

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function nexusPagRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("x-api-key", getApiKey());
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const retryableStatuses = new Set([429, 500, 502, 503, 504]);
  const maxAttempts = 3;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(`https://nexuspag.com${path}`, {
        ...init,
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
    } catch (error) {
      if (attempt === maxAttempts - 1) {
        throw new NexusPagError(
          error instanceof Error && error.name === "TimeoutError"
            ? "A NexusPag demorou para responder."
            : "Não foi possível conectar à NexusPag.",
        );
      }
      await wait(retryDelay(attempt));
      continue;
    }

    const responseText = await response.text();
    let payload: Record<string, unknown> = {};
    try {
      payload = responseText ? JSON.parse(responseText) as Record<string, unknown> : {};
    } catch {
      if (response.ok) throw new NexusPagError("A NexusPag retornou uma resposta inválida.", response.status);
    }

    if (response.ok) return payload as T;

    const code = typeof payload.code === "string" ? payload.code : undefined;
    if (retryableStatuses.has(response.status) && attempt < maxAttempts - 1) {
      await wait(retryDelay(attempt, response.headers.get("retry-after")));
      continue;
    }

    throw new NexusPagError(
      typeof payload.message === "string"
        ? payload.message.slice(0, 240)
        : typeof payload.error === "string"
          ? payload.error.slice(0, 240)
          : `A NexusPag respondeu com HTTP ${response.status}.`,
      response.status,
      code,
    );
  }

  throw new NexusPagError("Não foi possível concluir a comunicação com a NexusPag.");
}

export async function createNexusPagPix(input: {
  orderId: string;
  amountCents: number;
  siteUrl: string;
}): Promise<NexusPagTransaction> {
  const response = await nexusPagRequest<{
    success?: boolean;
    transaction?: NexusPagTransaction;
  }>("/api/pix/create", {
    method: "POST",
    body: JSON.stringify({
      amount: Number((input.amountCents / 100).toFixed(2)),
      description: "Código da Lábia — pacote digital",
      external_id: input.orderId,
      webhook_url: `${input.siteUrl}/api/webhooks/nexuspag`,
      expiration: 1800,
      product: {
        id: "codigo-da-labia",
        name: "Código da Lábia — pacote completo",
      },
    }),
  });

  const transaction = response.transaction;
  if (!response.success || !transaction?.id || !transaction.pix_copia_cola) {
    throw new NexusPagError("A NexusPag não retornou os dados necessários para gerar o PIX.");
  }
  if (Math.round(Number(transaction.amount) * 100) !== input.amountCents) {
    throw new NexusPagError("O valor retornado pela NexusPag não corresponde ao pedido.");
  }
  return transaction;
}

export async function getNexusPagPix(id: string): Promise<NexusPagTransaction> {
  return nexusPagRequest<NexusPagTransaction>(`/api/pix/${encodeURIComponent(id)}`);
}
