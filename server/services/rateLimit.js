// Rate-limit en memoria por clave (identidad o IP). En serverless es por
// instancia: frena abuso casual y scripts simples, no es un límite global.

const buckets = new Map();

export function checkRateLimit(key) {
  const max = Number(process.env.RATE_LIMIT_MAX || 20);
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 60000);
  const now = Date.now();

  let bucket = buckets.get(key);
  if (!bucket || now - bucket.start >= windowMs) {
    bucket = { start: now, count: 0 };
    buckets.set(key, bucket);
  }
  bucket.count += 1;

  // Limpieza ocasional para que el mapa no crezca sin fin.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (now - v.start >= windowMs) buckets.delete(k);
    }
  }

  return {
    allowed: bucket.count <= max,
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.start + windowMs - now) / 1000)),
  };
}
