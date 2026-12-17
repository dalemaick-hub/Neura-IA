// Función de Vercel: misma lógica que Express (server/chatHandler.js),
// incluido DELETE para borrar la propia sesión.
import { handleChat, handleDeleteSession } from "../server/chatHandler.js";
import { isOriginAllowed } from "../server/services/cors.js";

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (origin && isOriginAllowed(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, DELETE, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, x-guest-session",
  );
}

export default async function handler(req, res) {
  applyCors(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const ip =
    String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "desconocida";

  let result;
  if (req.method === "POST") {
    result = await handleChat({ headers: req.headers, body: req.body, ip });
  } else if (req.method === "DELETE") {
    result = await handleDeleteSession({ headers: req.headers, ip });
  } else {
    return res.status(405).json({ error: "Método no permitido" });
  }

  for (const [name, value] of Object.entries(result.headers || {})) {
    res.setHeader(name, value);
  }
  return res.status(result.status).json(result.json);
}
