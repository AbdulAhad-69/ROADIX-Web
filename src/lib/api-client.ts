export async function apiFetch<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | { ok: true; data: T }
    | { ok: false; error?: { message?: string; details?: Array<{ message: string }> } }
    | null;

  if (!response.ok || !payload || !payload.ok) {
    const firstDetail =
      payload && !payload.ok ? payload.error?.details?.[0]?.message : undefined;
    const message =
      firstDetail ??
      (payload && !payload.ok ? payload.error?.message : undefined) ??
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload.data;
}
