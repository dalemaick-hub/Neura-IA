# 🧠 NEURA-IA

> Inteligencia artificial enfocada en el análisis emocional y apoyo personalizado en tiempo real.

---

## ⚡ Demo rápida

```bash
npm install
npm run dev
```

Abre en tu navegador:
👉 http://localhost:5173

---

## 🚀 ¿Qué es NEURA?

NEURA-IA es una aplicación basada en inteligencia artificial capaz de analizar el estado emocional del usuario a partir de texto y ofrecer respuestas adaptadas, empáticas y útiles en tiempo real.

---

## 🎯 ¿Qué problema resuelve?

Muchas personas no tienen acceso inmediato a apoyo emocional o herramientas para gestionar lo que sienten.

NEURA busca ser un primer punto de apoyo accesible, rápido y privado.

---

## ✨ Características

* 🧠 Análisis emocional en tiempo real
* 💬 Respuestas personalizadas
* ⚡ Interfaz rápida y sencilla
* 🔒 Enfoque en privacidad del usuario

---

## 🚀 Cómo usar NEURA

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/neura-ia.git
cd neura-ia
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Ejecutar el proyecto

```bash
npm run dev
```

### 4. Abrir en navegador

```
http://localhost:5173
```

---

## 🧪 Ejemplo de uso

**Input:**

```
Hoy me siento muy estresado y cansado
```

**Output:**

```
Parece que estás pasando por un momento difícil. Intenta tomarte un descanso breve y respirar profundamente. Estoy aquí para ayudarte.
```

---

## 🧱 Estructura del proyecto

```bash
neura-ia/
├── src/
├── public/
├── package.json
└── README.md
```

---

## 📌 Estado del proyecto

🚧 En desarrollo — nuevas funcionalidades en camino.

---

## 🔮 Roadmap

* [ ] Mejora del análisis emocional
* [ ] Integración con API externa de IA
* [ ] Historial de conversaciones
* [ ] Interfaz más avanzada

---

---

## 🔒 Privacidad y seguridad

- La API exige autenticación: JWT de Supabase verificado en el servidor o
  UUID de invitado; el `sessionId` nunca viene del cliente.
- Detección de crisis antes del LLM, con recursos (024/112) y sin enviar ni
  guardar ese mensaje.
- No se guardan IP ni user-agent. Detalle completo en [PRIVACY.md](PRIVACY.md).
- Variables de entorno: ver `.env.example`. En Vercel hay que definir
  `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY` y
  `OPENAI_API_KEY` (y opcionalmente `CORS_ORIGINS`).

## 🤝 Contribuciones

Las contribuciones son bienvenidas.
Si quieres mejorar NEURA, abre un issue o pull request.

---

## 📄 Licencia

MIT License

---

## 💡 Nota

NEURA no sustituye ayuda profesional. Es una herramienta de apoyo inicial.


---

<div align="center">

### 🦋 Gracias por ayudar a que NEURA crezca.  
**Hecho con amor, diseño y propósito.**

</div>
