# Yanbal con Andrea — Professional Edition 4.0

Vue 3 + Quasar + Vite. Node 22+. Ejecutar npm ci, npm test, npm run build y npm run preview. Configurar VITE_API_URL con la API del entorno. No guardar secretos en frontend. Vercel sirve la SPA y las rutas SEO, Render sirve la API y Neon conserva datos. Cloudflare R2 aloja multimedia pública.

## Guía
El manual de administración está en public/manual-administracion.html y se enlaza desde Estado y ayuda. El diagnóstico consulta /api/admin/system/status con sesión válida. El sitio conserva la consulta por WhatsApp, no publica precios ni procesa pagos. Las campañas y temporadas respetan el horario de Bolivia.

## Validación antes de release
- npm test y npm run build; revisar errores de consola y rutas directas /catalogo, /regalos, /equipo, /revista, /reels, /producto/:id, /admin.
- Prueba anónima: catálogo, detalles, fotos compartidas, búsqueda, favoritos, regalos, dedicatoria, mensajes WhatsApp, revisión de metadatos/sitemap, desconexión y recuperación.
- Prueba autenticada: borrador, publicación, campaña, temporada, carga de medios, aprobación de testimonios, sesión y 2FA en una cuenta de prueba. No usar credenciales de producción en pruebas automatizadas. No activar 2FA sin códigos de recuperación y clave estable.
- Verifica los respaldos JSON y las referencias R2. Respaldar binarios por separado en ubicación privada. Restaurar primero en entorno de pruebas.

## Despliegue
API primero; revisar /api/health y /api/bootstrap; frontend después. Si hay regresión, volver a un commit compatible, sin eliminar tablas. Los despliegues exitosos no sustituyen pruebas end-to-end y móviles. No hay medición certificada de Core Web Vitals, pentest ni restauración integral en este release.
