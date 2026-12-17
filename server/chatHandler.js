// Lógica única del chat, compartida por Express (server/routes/chat.js) y
// por la función de Vercel (api/chat.js). Devuelve { status, json } y nunca
// filtra mensajes de error internos al cliente.

import { AuthError, resolveIdentity } from "./services/auth.js";
import { CRISIS_RESPONSE, detectCrisis } from "./services/crisis.js";
import { checkRateLimit } from "./services/rateLimit.js";
import { detectEmotion } from "./services/emotion.js";
import { generateResponse } from "./services/ai.js";
import { clearSessionData, getOrCreateSession } from "./services/sessionMemory.js";
import { AiNotConfiguredError } from "./services/openaiClient.js";

const MODES = new Set(["calmado", "motivador", "analitico", "directo"]);

function maxMessageLength() {
  return Number(process.env.MAX_MESSAGE_LENGTH || 2000);
}

function rateLimited(key) {
  const { allowed, retryAfterSeconds } = checkRateLimit(key);
  if (allowed) return null;
  return {
    status: 429,
    json: { error: "Demasiadas peticiones. Espera un momento e inténtalo de nuevo." },
    headers: { "Retry-After": String(retryAfterSeconds) },
  };
}

export async function handleChat({ headers, body, ip }) {
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const mode = MODES.has(body?.mode) ? body.mode : "calmado";

  if (!message) {
    return { status: 400, json: { error: "Mensaje inválido" } };
  }
  if (message.length > maxMessageLength()) {
    return {
      status: 413,
      json: { error: `Mensaje demasiado largo (máximo ${maxMessageLength()} caracteres)` },
    };
  }

  const limitedByIp = rateLimited(`ip:${ip || "desconocida"}`);
  if (limitedByIp) return limitedByIp;

  // Crisis primero: respuesta fija con recursos, sin LLM, sin guardar el
  // mensaje y aunque la persona no haya iniciado sesión.
  if (detectCrisis(message)) {
    return { status: 200, json: { ...CRISIS_RESPONSE, mode } };
  }

  let identity;
  try {
    identity = await resolveIdentity(headers);
  } catch (error) {
    if (error instanceof AuthError) {
      return { status: error.status, json: { error: error.message } };
    }
    throw error;
  }

  const limitedBySession = rateLimited(`session:${identity.sessionId}`);
  if (limitedBySession) return limitedBySession;

  try {
    await getOrCreateSession(identity.sessionId);
    const emotion = await detectEmotion(message);
    const result = await generateResponse(identity.sessionId, message, emotion, mode);
    return {
      status: 200,
      json: {
        emotion,
        response: result.reply,
        actionableAdvice: result.actionableAdvice,
        checkInPrompt: result.checkInPrompt,
        mode,
      },
    };
  } catch (error) {
    console.error("Error en /api/chat:", error);
    if (error instanceof AiNotConfiguredError) {
      return { status: 503, json: { error: "El servicio de IA no está configurado." } };
    }
    return { status: 502, json: { error: "Neura no pudo responder ahora. Inténtalo de nuevo." } };
  }
}

// Borra solo la sesión del dueño autenticado. `requestedId` (ruta antigua
// /session/:id) debe coincidir con la identidad; si no, 403.
export async function handleDeleteSession({ headers, ip, requestedId }) {
  const limitedByIp = rateLimited(`ip:${ip || "desconocida"}`);
  if (limitedByIp) return limitedByIp;

  let identity;
  try {
    identity = await resolveIdentity(headers);
  } catch (error) {
    if (error instanceof AuthError) {
      return { status: error.status, json: { error: error.message } };
    }
    throw error;
  }

  if (requestedId && requestedId !== identity.sessionId) {
    return { status: 403, json: { error: "No puedes borrar la sesión de otra persona" } };
  }

  try {
    await clearSessionData(identity.sessionId);
    return { status: 200, json: { ok: true } };
  } catch (error) {
    console.error("No se pudo limpiar la sesión:", error);
    return { status: 500, json: { error: "No se pudo limpiar la sesión" } };
  }
}
