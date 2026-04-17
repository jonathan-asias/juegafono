# Checklist de demo ante el jurado — Juegáfono

Usa esta lista en el orden indicado. Tiempo orientativo: **8–12 minutos**.

## Antes de la presentación

1. **Build y preview** (o el entorno de staging acordado): `npm run build` y `npm run preview`, o abre la URL desplegada.
2. **Dispositivo**: portátil + **móvil en la misma red** si quieres mostrar PWA/HTTPS (`npm run dev:https` con la IP local).
3. **Navegador**: Chrome o Edge (mejor soporte de PWA y DevTools).
4. **Sonido**: volumen audible para la sala; comprobar que el sistema no está en silencio.
5. **QR**: si compartes el enlace por QR, confirma que `VITE_APP_PUBLIC_URL` está definida en el build para que Open Graph muestre imagen y título correctos.

## Flujo principal (en vivo)

1. **Pantalla de inicio (splash)**  
   Explica que es una **pantalla estática** hasta que el niño o el adulto **toca o pulsa tecla** (sin animaciones automáticas al cargar, por sensibilidad sensorial). Cierra con un toque o Enter.

2. **Mapa de regiones**  
   Muestra las cinco tarjetas. Indica que solo **Amazonía** está disponible; el resto muestra “Próximamente” y un **diálogo** sin salir del mapa.

3. **Amazonía — narrativa**  
   Entra en Amazonía. Lee en voz alta el texto corto si aplica al guion. Señala el **header** con “Inicio” para volver al mapa.

4. **Escucha**  
   Reproduce un sonido de animal con el botón; menciona la **onda animada** solo mientras suena y el respeto a **prefers-reduced-motion**.

5. **Imita**  
   Explica el flujo: permiso de micrófono → grabación con forma de onda → mensaje positivo. Si no hay micrófono, muestra el **fallback corporal** vinculado al animal.

6. **Juega**  
   Inicia “¿Qué animal hace este sonido?”, elige una opción, muestra el **feedback con icono + texto** (no solo color) y **“Jugar otra vez”** para reiniciar.

7. **Accesibilidad (breve)**  
   Menciona: idioma `es`, skip link, foco visible, `aria-live` en resultados, contraste revisado.

8. **Privacidad y datos**  
   Datos solo en el dispositivo; sin identificadores; indicador de “región visitada” es **sutil** (navegación, no logro).

## Demostración offline (obligatoria)

Objetivo: probar que la app **sigue usable sin red** tras una carga previa (contexto rural / conectividad limitada).

1. Con la app ya abierta en **preview o producción** (no `npm run dev`, donde el service worker no aplica igual), espera unos segundos a que el **Service Worker** se registre.
2. Abre **DevTools** → pestaña **Application** (o **Aplicación**) → **Service Workers** y confirma que hay un worker **activo** para el origen.
3. En DevTools → **Network** / **Red**, activa **Offline** (o “Sin conexión”).
4. **Recarga la página** (`F5` o icono de recargar). La shell debe cargar desde cache.
5. Navega de nuevo: **mapa → Amazonía → secciones**. Los audios ya cacheados deben reproducirse; si algo no estaba visitado antes, coméntalo como límite esperable.
6. Desactiva **Offline** para volver a la red.

> **Frase sugerida para el jurado**: “La primera visita puede necesitar conexión; después el trabajo del service worker permite volver a abrir la experiencia con lo ya guardado en el dispositivo.”

## Opcional (si hay tiempo)

- `npm run test:coverage` o mostrar el informe `coverage/` generado.
- `npm run build:analyze` y abrir `dist/stats.html` para el tamaño del bundle.
- `npm run lint:a11y` con `npm run preview` en otra terminal (puerto 4173).

## Cierre

Resume: **offline-first**, **primera infancia con mediación adulta**, **accesibilidad WCAG 2.2 AA** como objetivo, **sin gamificación por puntuaciones**, **privacidad local**.
