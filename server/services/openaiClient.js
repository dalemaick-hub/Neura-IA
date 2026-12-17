import OpenAI from "openai";

let client = null;

export class AiNotConfiguredError extends Error {
  constructor() {
    super("OPENAI_API_KEY no configurada");
    this.code = "AI_NOT_CONFIGURED";
  }
}

// Cliente perezoso: el servidor arranca sin clave y solo falla (con error
// controlado) cuando alguien intenta usar la IA.
export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) {
    throw new AiNotConfiguredError();
  }
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: Number(process.env.OPENAI_TIMEOUT_MS || 20000),
      maxRetries: 1,
    });
  }
  return client;
}

export function isAiConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}
