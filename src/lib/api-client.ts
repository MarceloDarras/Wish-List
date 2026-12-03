export async function apiRequest<T>(
  input: string,
  init?: RequestInit
): Promise<{ ok: true; data: T; status: number } | { ok: false; error: string; status: number }> {
  try {
    const response = await fetch(input, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });

    const json = (await response.json().catch(() => ({}))) as { error?: string } & T;
    if (!response.ok) {
      return {
        ok: false,
        error: json.error || "Ocurrió un error al procesar la solicitud.",
        status: response.status,
      };
    }

    return { ok: true, data: json, status: response.status };
  } catch {
    return {
      ok: false,
      error: "No se pudo conectar con el servidor. Intenta nuevamente.",
      status: 0,
    };
  }
}
