# Privacidad de NEURA

NEURA es una herramienta de apoyo emocional. No sustituye ayuda profesional.
En crisis en España: **024** (gratuito, 24 h) o **112** si hay riesgo inmediato.

## Qué se guarda

- **En tu navegador (localStorage):** tu historial de chat y tu perfil de
  estados de ánimo, separados por usuario. Si entras como invitado, un UUID
  aleatorio que identifica tu sesión de invitado.
- **En el servidor (Supabase, si está configurado):** los mensajes de la
  conversación con la emoción detectada y un resumen breve de memoria
  (temas y estilo) para dar continuidad. El historial que se usa como
  contexto se poda: al resumirse, quedan los últimos mensajes.
- **No se guarda** tu dirección IP ni tu navegador (user-agent). La IP solo
  se usa en memoria, unos segundos, para limitar abusos (rate-limit).

## Qué se envía a terceros

- **OpenAI:** cada mensaje, junto con el historial reciente y el resumen de
  memoria, se envía a la API de OpenAI para detectar la emoción y generar la
  respuesta. No compartas datos que no quieras enviar a ese proveedor.
- **Supabase:** autenticación y, si está configurado, almacenamiento de la
  sesión como se describe arriba.
- **Excepción de crisis:** si el mensaje contiene señales de ideación
  suicida o autolesión, NEURA responde con un texto fijo de ayuda y recursos.
  Ese mensaje **no** se envía a OpenAI ni se guarda en el servidor.

## Borrado

El botón «Limpiar historial» del chat borra tu historial local y pide al
servidor que borre tu sesión, tus mensajes y tu memoria. Solo el dueño de la
sesión (usuario autenticado o invitado con su UUID) puede borrarla.

## Retención

No hay borrado automático por antigüedad: los datos quedan hasta que los
borras con el botón anterior. Quien opere NEURA debe revisar periódicamente
las tablas de Supabase, activar Row Level Security y valorar una política de
retención (por ejemplo, borrar sesiones inactivas de más de 90 días).
