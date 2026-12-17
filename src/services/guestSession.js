// Identidad de invitado: UUID criptográfico guardado en el navegador.
// Es la credencial de la sesión de invitado (header x-guest-session);
// nunca se comparte una sesión "anonymous" entre desconocidos.

const GUEST_KEY = "neura_guest";
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidGuestId(id) {
  return typeof id === "string" && UUID_RE.test(id);
}

export function readGuest() {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return null;
    const guest = JSON.parse(raw);
    // Invitados antiguos con id adivinable (guest_xxxx) se descartan.
    return isValidGuestId(guest?.id) ? guest : null;
  } catch {
    return null;
  }
}

export function createGuest() {
  const guest = {
    id: crypto.randomUUID(),
    email: "invitado@neura.ia",
    user_metadata: { username: "Invitado" },
    is_guest: true,
  };
  localStorage.setItem(GUEST_KEY, JSON.stringify(guest));
  return guest;
}

export function getOrCreateGuest() {
  return readGuest() || createGuest();
}

export function clearGuest() {
  localStorage.removeItem(GUEST_KEY);
}
