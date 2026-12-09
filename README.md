# Yanbal con Andrea — Frontend

Vue 3 + Vite. Catálogo público, promociones, novedades, contacto por WhatsApp y panel administrativo en `/admin`.

## Local
Node.js 22+. Copia `.env.example` a `.env`, ejecuta `npm install` y `npm run dev`. El backend debe estar disponible en `VITE_API_URL`.

## Vercel
Importa este repositorio, usa el preset Vite y configura `VITE_API_URL` con la URL HTTPS del backend en Render (sin `/api`). El build es `npm run build` y la salida `dist`. Agrega la URL de Vercel a `FRONTEND_ORIGINS` en el backend.

Backend: https://github.com/alexby2g/yanbal-andrea-backend
