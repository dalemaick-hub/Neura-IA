// Identidad de la petición. El sessionId NUNCA viene del body:
// - Usuario registrado: JWT de Supabase en `Authorization: Bearer <token>`,
//   verificado contra Supabase Auth; sessionId = id del usuario del token.
// - Invitado: UUID criptográfico generado en el cliente y enviado en el
//   header `x-guest-session`; actúa como credencial de su propia sesión.

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class AuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.status = status;
  }
}

async function verifySupabaseToken(token) {
  // Acepta también los nombres VITE_* ya configurados en Vercel, para no
  // exigir duplicar variables: la anon key es pública y la URL también.
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const apiKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !apiKey) {
    throw new AuthError("Autenticación no configurada en el servidor", 503);
  }
  let response;
  try {
    response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${token}`, apikey: apiKey },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new AuthError("No se pudo verificar la sesión", 503);
  }
  if (!response.ok) {
    throw new AuthError("Sesión no válida o caducada");
  }
  const user = await response.json().catch(() => null);
  if (!user?.id) {
    throw new AuthError("Sesión no válida o caducada");
  }
  return user.id;
}

// headers: objeto con claves en minúscula (Express y Vercel coinciden).
export async function resolveIdentity(headers) {
  const authorization = headers["authorization"] || "";
  const bearer = /^Bearer\s+(.+)$/i.exec(authorization)?.[1]?.trim();
  if (bearer) {
    const userId = await verifySupabaseToken(bearer);
    return { sessionId: userId, kind: "user" };
  }

  const guest = headers["x-guest-session"];
  if (guest && UUID_RE.test(String(guest).trim())) {
    return { sessionId: `guest:${String(guest).trim().toLowerCase()}`, kind: "guest" };
  }

  throw new AuthError("Falta autenticación");
}
