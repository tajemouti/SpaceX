export interface FetchJsonOptions {
  timeoutMs?: number;
  revalidate?: number;
  headers?: Record<string, string>;
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  options: FetchJsonOptions = {}
): Promise<T> {
  const { timeoutMs = 4500, revalidate = 600, headers = {} } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "SpaceX-Orbital-OS/2.0 (https://github.com/tajemouti/SpaceX)",
        ...headers,
      },
      next: { revalidate },
    });

    if (!response.ok) {
      throw new Error(`Upstream HTTP ${response.status} for ${url}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}
