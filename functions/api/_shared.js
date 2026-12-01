// Helpers shared by the /api functions (Cloudflare Pages Functions).

export function json(body, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": maxAge ? `public, max-age=${maxAge}` : "no-store",
    },
  });
}

// Serve from Cloudflare's edge cache when possible, so many users share one upstream request.
export async function cached(context, key, ttl, produce) {
  const cache = caches.default;
  const cacheKey = new Request(`https://cache.signalpilot.internal/${key}`);
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  const res = await produce();
  if (res.status === 200) {
    const copy = new Response(res.clone().body, res);
    copy.headers.set("cache-control", `public, max-age=${ttl}`);
    context.waitUntil(cache.put(cacheKey, copy));
  }
  return res;
}

export async function getJSON(url, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
