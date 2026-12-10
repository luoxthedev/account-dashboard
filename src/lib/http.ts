export async function readJsonBody<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export class PlatformFetchError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "PlatformFetchError";
    this.status = status;
  }
}

export function assertSameOriginMutation(request: Request): Response | null {
  const method = request.method.toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    return null;
  }
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return new Response(JSON.stringify({ error: "Requête interdite" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}