import { supabase } from "../supabase";
import { getOrCreateGuest, readGuest } from "./guestSession.js";

// Sin VITE_API_URL se usa el mismo origen (Vercel sirve /api/chat).
// En desarrollo, Vite hace proxy de /api al backend local (vite.config.js).
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function authHeaders() {
  const guest = readGuest();
  if (guest) {
    return { "x-guest-session": guest.id };
  }
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.access_token) {
    return { Authorization: `Bearer ${session.access_token}` };
  }
  // Sin login ni invitado previo (p. ej. mini-chat de la portada):
  // identidad de invitado propia, nunca una sesión compartida.
  return { "x-guest-session": getOrCreateGuest().id };
}

export async function analizarEmocion(texto, mode = "calmado") {
  const normalizedText = texto?.trim();

  if (!normalizedText) {
    return {
      emotion: "neutral",
      response: "",
      actionableAdvice: "",
      checkInPrompt: "",
      mode,
    };
  }

  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeaders()),
      },
      body: JSON.stringify({ message: normalizedText, mode }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "No se pudo analizar el mensaje.");
    }
    return data;
  } catch (error) {
    console.error("Error al consultar la IA:", error);
    return {
      emotion: "neutral",
      response:
        error.message === "Failed to fetch"
          ? "No pude contactar con Neura. Revisa tu conexión e inténtalo de nuevo."
          : error.message || "Error conectando con Neura",
      actionableAdvice: "Respira profundo una vez y vuelve a intentarlo en unos segundos.",
      checkInPrompt: "¿Quieres que lo intentemos otra vez?",
      mode,
    };
  }
}

export async function resetNeuraSession() {
  try {
    await fetch(`${API_URL}/api/chat`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
  } catch (error) {
    console.error("No se pudo limpiar la sesión de Neura:", error);
  }
}

export async function askNeura(message, mode = "calmado") {
  return analizarEmocion(message, mode);
}
