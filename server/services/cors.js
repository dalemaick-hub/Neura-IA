// Orígenes permitidos: CORS_ORIGINS (lista separada por comas) o, por
// defecto, desarrollo local y los dominios conocidos de NEURA.

const DEFAULT_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "https://neura-ia-v3cc.vercel.app",
  "https://neura-ia.com",
  "https://www.neura-ia.com",
];

export function allowedOrigins() {
  const fromEnv = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
  return fromEnv.length ? fromEnv : DEFAULT_ORIGINS;
}

export function isOriginAllowed(origin) {
  // Sin Origin (curl, mismo origen, apps) no es un navegador cross-origin.
  if (!origin) return true;
  return allowedOrigins().includes(origin.replace(/\/$/, ""));
}
