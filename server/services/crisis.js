// Detección determinista de crisis: se ejecuta ANTES de llamar al LLM.
// Si hay señales de ideación suicida o autolesión, se responde con un texto
// fijo y recursos de ayuda, sin enviar el mensaje a OpenAI y sin guardarlo.

const PATTERNS = [
  /\b(quiero|voy a|pienso|pensando en|ganas de)\s+(morir(me)?|matarme|suicidarme|quitarme la vida|acabar con mi vida)\b/i,
  /\b(me quiero matar|me voy a matar|quiero suicidarme|voy a suicidarme)\b/i,
  /\b(suicid(io|arme|arse)|autolesi[oó]n|hacerme da[ñn]o|lastimarme|herirme)\b/i,
  /\b(no quiero (seguir )?(vivir|viviendo)|no quiero estar (aqu[ií]|vivo|viva)|mejor (estar[ií]a )?muerto|mejor muerta)\b/i,
  /\b(quitarme la vida|acabar conmigo|terminar con mi vida|desaparecer para siempre)\b/i,
  /\b(cortarme|quemarme)\b.*\b(quiero|voy|ganas|pienso)\b/i,
  /\b(quiero|voy a|ganas de)\b.*\b(cortarme|quemarme|hacerme da[ñn]o)\b/i,
  /\bno (vale|merece) la pena (seguir )?vivir\b/i,
  /\b(ideaci[oó]n suicida|pensamientos suicidas|quiero dejar de existir)\b/i,
];

export function detectCrisis(text) {
  if (!text) return false;
  const normalized = String(text).toLowerCase();
  return PATTERNS.some((pattern) => pattern.test(normalized));
}

export const CRISIS_RESPONSE = {
  emotion: "crisis",
  response:
    "Siento mucho que estés pasando por esto, y me alegra que lo hayas dicho. " +
    "No estás solo/a: en España puedes llamar ahora mismo al 024 (línea de atención a la conducta suicida, gratuita, 24 h, confidencial) " +
    "o al 112 si sientes que puedes hacerte daño de forma inmediata. " +
    "Si estás fuera de España, llama al número de emergencias de tu país o busca una línea de crisis local. " +
    "Si puedes, cuéntaselo también a una persona de confianza y no te quedes solo/a con esto.",
  actionableAdvice:
    "Llama ahora al 024 (España, gratis y 24 h) o al 112 si hay riesgo inmediato. Si puedes, quédate acompañado/a.",
  checkInPrompt: "¿Hay alguien cerca o de confianza a quien puedas avisar ahora mismo?",
  crisis: true,
};
