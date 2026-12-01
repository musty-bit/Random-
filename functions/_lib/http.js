// Small helpers shared by the /api functions (Cloudflare Pages Functions).

export function json(body, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": maxAge ? `public, max-age=${maxAge}` : "no-store",
    },
  });
}

// Cache a JSON-able value in Cloudflare's edge cache so many users (and the alert
// checker) share one upstream request. `produce` may throw; errors are not cached.
export async function cachedJSON(context, key, ttl, produce) {
  const cache = caches.default;
  const cacheKey = new Request(`https://cache.signalpilot.internal/${key}`);
  const hit = await cache.match(cacheKey);
  if (hit) return hit.json();
  const value = await produce();
  const res = new Response(JSON.stringify(value), {
    headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` },
  });
  const put = cache.put(cacheKey, res);
  if (context && context.waitUntil) context.waitUntil(put); else await put;
  return value;
}

export async function getJSON(url, timeoutMs = 10000, init = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal, headers: { accept: "application/json", ...(init.headers || {}) } });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function readJSON(request, maxBytes = 8000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("Request too large");
  return JSON.parse(text || "{}");
}

// Constant-time-ish string comparison for secrets.
export function sameSecret(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
