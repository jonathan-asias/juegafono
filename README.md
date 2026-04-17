# Juegáfono

## Descripción del proyecto y contexto de la convocatoria

**Juegáfono** es una aplicación web progresiva (PWA) pensada para **primera infancia** en acompañamiento de un **adulto mediador**. Invita a explorar la **fauna sonora** de las grandes regiones naturales de **Colombia** mediante escucha, imitación y un juego sencillo de identificación de sonidos.

Este repositorio corresponde al **MVP (v0.1.0)** presentado en el marco de la convocatoria: prioriza **accesibilidad**, **uso en contextos con conectividad limitada**, **privacidad por diseño** (sin datos personales en servidor; almacenamiento local opcional y anónimo) y un enfoque **pedagógico no competitivo** (sin puntuaciones ni “logros” que sustituyan al vínculo adulto–niño).

---

## Screenshot o descripción visual del flujo principal

> **Nota:** Para la documentación impresa o la memoria del proyecto, se recomienda añadir una captura en `docs/screenshots/` y enlazarla aquí.

**Flujo en pantallas:**

1. **Splash**: pantalla de bienvenida a pantalla completa; el usuario debe **tocar o usar teclado** para continuar (no hay animaciones automáticas al cargar).
2. **Mapa**: cinco tarjetas de regiones; solo **Amazonía** está disponible; las demás muestran “Próximamente” y un diálogo accesible.
3. **Detalle de región**: texto narrativo, sección **Escucha** (reproductor), **Imita** (grabación con visualización de onda y mensajes positivos), **Juega** (adivinar el animal por el sonido), más material imprimible cuando exista el PDF.

---

## Instrucciones de instalación y desarrollo local

### Requisitos

- **Node.js** ≥ 18  
- **npm** (incluido con Node)

### Instalación

```bash
git clone <url-del-repositorio>
cd juegafono
npm install
```

### Desarrollo

```bash
npm run dev
```

Abre la URL que muestra Vite (normalmente `http://localhost:5173`).

### HTTPS en red local (PWA / dispositivo físico)

Útil para instalar la PWA o probar permisos en el móvil:

```bash
npm run dev:https
```

Confía en el certificado autofirmado del navegador cuando el sistema lo solicite.

### Build y vista previa (Service Worker activo)

El service worker del plugin PWA se comporta de forma fiable en **preview de producción**, no en el servidor de desarrollo clásico:

```bash
npm run build
npm run preview
```

Por defecto: `http://localhost:4173`.

### Variables de entorno

Copia `.env.example` a `.env` o `.env.local` y define `VITE_APP_PUBLIC_URL` en despliegues donde importen las meta **Open Graph** (compartir por QR o redes).

### Tests

```bash
npm test                 # unitarios (Vitest)
npm run test:coverage    # unitarios + cobertura (umbrales en vitest.config.js)
npm run test:e2e         # E2E (Playwright; requiere build vía webServer del proyecto)
```

### Análisis del bundle

```bash
npm run build:analyze
```

Genera `dist/stats.html` (rollup-plugin-visualizer).

### Auditoría de accesibilidad por CLI

Con la app servida en preview (`npm run preview` en una terminal):

```bash
npm run lint:a11y
```

Ejecuta `@axe-core/cli` contra `http://127.0.0.1:4173` y falla si hay violaciones según la herramienta (`-q`).

---

## Instrucciones para agregar una nueva región (equipo no técnico)

Sigue estos pasos en orden. Si algo no está claro, deja la región en **“Próximamente”** (`available: false`) hasta tener todos los materiales.

### 1. Contenido pedagógico

1. Elige el **nombre** de la región tal como debe verse en pantalla.
2. Redacta **descripción corta** (una línea) y **larga** (párrafo para adulto mediador).
3. Define el **paisaje sonoro** en una frase (“qué se escucha” en esa región).
4. Elige **emoji** representativo (un solo carácter visible en la tarjeta).

### 2. Animales y archivos

Para cada animal necesitas:

- Nombre común y, si aplica, **nombre científico**.
- Indica si es **representativo** o **secundario** (solo uno representativo por región para la imitación).
- Un archivo de **audio** en `public/assets/audio/<slug-region>/` (por ejemplo `.mp3`).
- Una **imagen** en `public/assets/images/<slug-region>/` (por ejemplo `.png` o `.webp`).
- **Dato curioso** y **descripción del sonido** (texto corto, apto para leer en voz alta).

### 3. Juego “adivina el sonido”

- Redacta la **pregunta** (por defecto similar a la de Amazonía).
- Lista los **IDs de animales distractores** que ya existan en el proyecto (de otras regiones) para las opciones incorrectas.

### 4. Material imprimible (opcional)

- Coloca el PDF en `public/assets/printables/` y anota la ruta en la región.

### 5. Actualizar datos en el código

1. Abre el archivo `src/features/regions/regions.data.js`.
2. Localiza el objeto de la región (o el stub) y completa todos los campos siguiendo el ejemplo de **Amazonía**.
3. Pon **`available: true`** solo cuando audio, imágenes y textos estén listos y probados.
4. Los **colores** de la tarjeta usan variables CSS en `src/styles/globals.css` (`--color-region-...`). Si hace falta un color nuevo, pídele al equipo técnico que añada el par `--color-region-x` y `--color-region-x-light` con **contraste suficiente** sobre texto blanco u oscuro.

### 6. Prueba rápida

1. `npm run dev` o `npm run preview` tras `npm run build`.
2. Comprueba la tarjeta en el mapa, el detalle, el sonido, el juego y la imitación.

---

## Checklist de accesibilidad WCAG 2.2 AA (estado)

Evaluación orientativa del MVP; el criterio **“Cumplido”** indica que está abordado en diseño y código actual. Algunos puntos requieren validación manual con usuarios o contenido final.

| Criterio | Resumen | Estado |
| -------- | ------- | ------ |
| **1.1.1** Contenido no textual | Iconos decorativos con `aria-hidden`; controles con nombre accesible | Cumplido |
| **1.3.1** Info y relaciones | Estructura de encabezados `h1`→`h2`→`h3`; regiones semánticas | Cumplido |
| **1.4.3** Contraste mínimo | Texto sobre fondos de región revisado (p. ej. Orinoquía ajustada); objetivo 4.5:1 | Cumplido / revisar al añadir regiones |
| **1.4.10** Reflujo | Layout responsive con Tailwind | Cumplido |
| **1.4.11** Contraste no textual | Foco visible; UI no depende solo del color | Cumplido |
| **1.4.12** Espaciado de texto | Base ≥16px en cuerpo; sin impedir zoom del usuario | Cumplido |
| **2.1.1** Teclado | Mapa, diálogos, juego y splash operables con teclado | Cumplido |
| **2.4.1** Evitar bloques | Skip link “Ir al contenido principal” al inicio del `body` | Cumplido |
| **2.4.3** Orden del foco | Orden coherente en formularios y modales | Cumplido |
| **2.4.7** Foco visible | `:focus-visible` y anillo en interactivos | Cumplido |
| **2.5.5** Tamaño del objetivo táctil | Mínimo 48×48 px en E2E; botones principales con `min-h` adecuado | Cumplido |
| **3.2.1** Al enfocar | Sin cambios de contexto solo al enfocar | Cumplido |
| **3.3.1** Identificación de errores | Juego da feedback textual + icono, no solo color | Cumplido |
| **3.3.2** Etiquetas o instrucciones | Controles con `aria-label` donde corresponde | Cumplido |
| **4.1.2** Nombre, rol, valor | Botones, radios, diálogo “próximamente”; reproductor anunciado | Cumplido |
| **4.1.3** Mensajes de estado | `aria-live` en resultados del juego; LiveAnnouncer dual | Cumplido |

**Herramientas:** auditoría automática con **axe-core** en desarrollo y prueba E2E con axe; no sustituye una evaluación completa con usuarios.

---

## Decisiones de diseño: principios pedagógicos en el código

1. **Mediación adulta**  
   Textos y ritmo pensados para que un adulto acompañe; no hay narrativa que sustituya la interacción humana.

2. **Exploración sin competencia**  
   Sin puntajes ni rankings. La persistencia local marca solo **“pasé por aquí”** (navegación), no “completaste” ni estrellas.

3. **Refuerzo positivo en la imitación**  
   Mensajes de celebración en archivo dedicado (`celebrationMessages.js`), siempre positivos; sin juicio de desempeño por tiempo o volumen.

4. **Privacidad y dignidad**  
   Sin identificadores; datos anónimos en el dispositivo; audio de imitación no se analiza ni compara automáticamente; la grabación no se guarda en disco.

5. **Respeto sensorial**  
   `prefers-reduced-motion` reduce o elimina animaciones; la pantalla inicial no reproduce animaciones hasta que el usuario actúa; ondas de audio solo durante la reproducción.

---

## Offline first: caching para contextos rurales

- **Instalación PWA:** el manifest (`vite-plugin-pwa`) define iconos, colores de tema y **screenshots** para la entrada en tiendas / instalación; la “splash” del sistema usa `theme_color` y `background_color` junto con los iconos maskable.
- **Precache (Workbox):** en el build se incluyen el HTML/JS/CSS del shell, iconos y, según globs, **audios e imágenes** bajo `public/assets/`. Así, tras una primera visita con red, gran parte del contenido pesado queda en **Cache Storage**.
- **Runtime:** la **navegación** usa *Network First* con timeout corto y fallback a cache; los **audios** usan *Cache First* con soporte de **Range requests**; las **imágenes** *Stale While Revalidate*; los **PDF** *Cache First* cuando existan en `/assets/printables/`.
- **Sin red:** una vez activo el **service worker**, el usuario puede volver a abrir la app y recorrer lo ya cacheado; la primera carga o nuevos assets grandes pueden seguir necesitando conexión.

Para probar: `npm run build && npm run preview`, registrar el worker, luego modo **Offline** en DevTools y recargar.

---

## Scripts útiles (resumen)

| Script | Descripción |
| ------ | ----------- |
| `npm run dev` | Desarrollo Vite |
| `npm run dev:https` | Desarrollo con HTTPS (certificado local) |
| `npm run build` | Build producción |
| `npm run build:analyze` | Build + informe `dist/stats.html` |
| `npm run preview` | Sirve `dist/` (SW activo) |
| `npm test` | Tests unitarios |
| `npm run test:coverage` | Cobertura v8 |
| `npm run test:e2e` | Playwright |
| `npm run lint` | ESLint |
| `npm run lint:a11y` | axe CLI (requiere `preview` en :4173) |
| `npm run gen:pwa-icons` | Regenera PNG desde `favicon.svg` |

---

## Guía rápida para la demo en vivo

Pasos detallados (incluida la demostración offline con DevTools) en [`DEMO_CHECKLIST.md`](./DEMO_CHECKLIST.md).

---

## Licencia y créditos

Proyecto académico / convocatoria — ajustar licencia y autores según lo requiera la entidad convocante.
#   j u e g a f o n o  
 