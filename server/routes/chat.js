import express from "express";
import { handleChat, handleDeleteSession } from "../chatHandler.js";

const router = express.Router();

function clientIp(req) {
  // Solo para rate-limit en memoria; no se guarda.
  return req.ip || req.socket?.remoteAddress || "desconocida";
}

function send(res, result) {
  for (const [name, value] of Object.entries(result.headers || {})) {
    res.set(name, value);
  }
  return res.status(result.status).json(result.json);
}

router.post("/", async (req, res) => {
  send(res, await handleChat({ headers: req.headers, body: req.body, ip: clientIp(req) }));
});

// Borra la sesión del dueño autenticado.
router.delete("/", async (req, res) => {
  send(res, await handleDeleteSession({ headers: req.headers, ip: clientIp(req) }));
});

// Ruta antigua: solo funciona si el id coincide con la identidad.
router.delete("/session/:sessionId", async (req, res) => {
  send(
    res,
    await handleDeleteSession({
      headers: req.headers,
      ip: clientIp(req),
      requestedId: req.params.sessionId,
    }),
  );
});

export default router;
