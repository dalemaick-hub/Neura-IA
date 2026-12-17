import "dotenv/config";
import express from "express";
import cors from "cors";
import chatRoute from "./routes/chat.js";
import { isOriginAllowed } from "./services/cors.js";
import { isAiConfigured } from "./services/openaiClient.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(
  cors({
    origin(origin, callback) {
      callback(null, isOriginAllowed(origin));
    },
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-guest-session"],
  }),
);
app.use(express.json({ limit: "16kb" }));
app.use("/api/chat", chatRoute);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: isAiConfigured() });
});

app.get("/", (_req, res) => {
  res.send("API funcionando");
});

// Errores de parseo JSON y demás: respuesta genérica, sin filtrar internos.
// eslint-disable-next-line no-unused-vars
app.use((error, _req, res, _next) => {
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: "Petición demasiado grande" });
  }
  if (error instanceof SyntaxError) {
    return res.status(400).json({ error: "JSON inválido" });
  }
  console.error("Error no controlado:", error);
  return res.status(500).json({ error: "Error interno" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Neura backend running on port ${PORT}`);
  if (!isAiConfigured()) {
    console.warn("Aviso: OPENAI_API_KEY no configurada; el chat responderá 503.");
  }
});
