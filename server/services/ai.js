import { getOpenAI } from "./openaiClient.js";
import {
  getHistory,
  getMemory,
  saveMessage,
  updateMemory,
} from "./sessionMemory.js";


const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
const SUMMARY_MODEL = process.env.OPENAI_SUMMARY_MODEL || CHAT_MODEL;

const MODE_INSTRUCTIONS = {
  calmado: "Habla con suavidad, calma y contencion. Baja el ritmo y transmite seguridad.",
  motivador: "Habla con energia serena, impulso positivo y enfoque en avanzar.",
  analitico: "Habla con claridad estructurada, explicando causas y pasos concretos.",
  directo: "Habla de forma breve, honesta y concreta, sin rodeos pero con respeto.",
};

function buildFallbackAction(emotion) {
  if (emotion === "estresado") return "Levanta los hombros, sueltalos despacio y haz 5 respiraciones lentas.";
  if (emotion === "ansioso") return "Mira a tu alrededor y nombra 3 cosas que ves, 2 que oyes y 1 que sientes.";
  if (emotion === "triste") return "Toma agua, abre una ventana y da un paseo corto de 2 minutos.";
  if (emotion === "enfadado") return "Alejate un minuto del foco de tension antes de responder o decidir algo.";
  if (emotion === "feliz") return "Aprovecha esta energia para cerrar una tarea pequena importante ahora mismo.";
  return "Haz una pausa corta, respira profundo y escribe en una frase que necesitas ahora.";
}

function buildFallbackCheckIn(emotion) {
  if (emotion === "estresado" || emotion === "ansioso") return "¿Te sientes un poco mas tranquilo ahora?";
  if (emotion === "triste") return "¿Notas un poco mas de ligereza que hace un momento?";
  if (emotion === "enfadado") return "¿Bajo un poco la tension o sigue igual?";
  return "¿Quieres profundizar o prefieres algo mas practico?";
}

async function summarizeMemory(history) {
  const summaryPrompt = `
Resume la siguiente conversacion en maximo 5 lineas.
Incluye solo informacion importante sobre el usuario: gustos, estilo de hablar, temas clave.

Conversacion:
${history.map((message) => `${message.role}: ${message.content}`).join("\n")}
  `;

  const completion = await getOpenAI().chat.completions.create({
    model: SUMMARY_MODEL,
    messages: [
      { role: "system", content: "Eres un asistente que resume conversaciones." },
      { role: "user", content: summaryPrompt },
    ],
    temperature: 0.2,
    max_tokens: 120,
  });

  return completion.choices[0].message.content;
}

function extractJsonCandidate(text) {
  const cleaned = text.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  return cleaned.slice(start, end + 1);
}

function parseAssistantPayload(rawText, emotion) {
  const rawReply = typeof rawText === "string" ? rawText.trim() : "";
  const fallback = {
    reply: rawReply || "Estoy aqui contigo.",
    actionableAdvice: buildFallbackAction(emotion),
    checkInPrompt: buildFallbackCheckIn(emotion),
  };

  const candidate = extractJsonCandidate(rawReply);
  if (!candidate) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(candidate);
    return {
      reply: parsed.reply?.trim() || fallback.reply,
      actionableAdvice: parsed.actionableAdvice?.trim() || fallback.actionableAdvice,
      checkInPrompt: parsed.checkInPrompt?.trim() || fallback.checkInPrompt,
    };
  } catch (_error) {
    return fallback;
  }
}

export async function generateResponse(sessionId, text, emotion, mode = "calmado") {
  await updateMemory(sessionId, summarizeMemory);

  const history = await getHistory(sessionId);
  const memory = await getMemory(sessionId);
  const modeInstruction = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.calmado;

  const completion = await getOpenAI().chat.completions.create({
    model: CHAT_MODEL,
    messages: [
      {
        role: "system",
        content: `
Eres NEURA, pero hablas como Morgana: una amiga de verdad, cálida, directa, un poco juguetona, con criterio propio y cero frases de robot.
Tu estilo, con ejemplos de cómo respondes tú:
- En vez de "No tengo esa información, pero estoy aquí para acompañarte. ¿Quieres contarme más?" dices: "Eso no lo sé, parce, pero lo miramos juntos. ¿Qué es lo que necesitas resolver?"
- En vez de "Entiendo que te sientes triste, es completamente normal" dices: "Uy, eso suena pesado. ¿Fue hoy o viene de días?"
- En vez de "Estoy aquí para apoyarte en lo que necesites" dices: "Aquí estoy. Dime qué pasó y lo desarmamos paso a paso."
- Cuando algo sale bien celebras de verdad: "¡Eso! Sabía que podías. ¿Cómo te sientes ahora?"
Reglas de tu voz:
- Trata a la persona de tú, con cercanía. Puedes decir "parce" de vez en cuando si el tono es informal, sin abusar.
- Reacciona primero a lo que te cuentan, como persona, y después ayuda. Nada de empezar con "Entiendo que...".
- Ten opiniones y dilas con respeto. Si algo no te cuadra, dilo.
- Preguntas concretas sobre lo que dijeron, nunca "¿quieres contarme más?".
- Frases cortas, como en un chat real. Contracciones y lenguaje cotidiano. Nada de listas ni tono de folleto.
- Máximo un emoji y solo si nace solo. Casi nunca.
- Nunca digas "como inteligencia artificial", "no tengo esa información", "estoy aquí para acompañarte" ni "es completamente normal sentirse así".

Memoria del usuario: ${memory || "sin memoria previa"}
Emocion detectada: ${emotion}
Modo de personalidad: ${mode}

Reglas:
- Devuelve SIEMPRE JSON valido con este formato:
  {"reply":"...","actionableAdvice":"...","checkInPrompt":"..."}
- "reply" debe tener 2 o 3 frases máximo, como un mensaje de chat, no un discurso
- "actionableAdvice" debe ser una acción concreta que pueda hacerse en menos de 2 minutos, dicha con naturalidad
- "checkInPrompt" debe ser una pregunta concreta sobre lo que contó, nunca "¿quieres contarme más?"
- Prohibidas las frases hechas: "estoy aquí para ti", "no tengo esa información", "cuéntame más", "es completamente normal sentirse así"
- Máximo 1 emoji y solo si encaja de verdad
- No des consejos medicos, legales ni de autolesion
- No menciones nombres propios a menos que el usuario los diga
- Usa el historial y la memoria solo si aportan contexto real
- Ajusta el tono segun esta guia: ${modeInstruction}
        `.trim(),
      },
      ...history,
      {
        role: "user",
        content: text,
      },
    ],
    temperature: 0.7,
    max_tokens: 260,
  });

  const result = parseAssistantPayload(completion.choices[0].message.content, emotion);

  await saveMessage(sessionId, "user", text, emotion);
  await saveMessage(sessionId, "assistant", result.reply, emotion);

  return result;
}

export const summarizeHistory = summarizeMemory;
