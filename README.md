# 🎵 Juegáfono

> Sistema de exploración sonora para la primera infancia  
> **Convocatoria Territorios de Arte, Juego y Vida — Categoría 1**

[![Deploy](https://img.shields.io/badge/deploy-vercel-black?logo=vercel)](https://juegafono.vercel.app)
[![PWA](https://img.shields.io/badge/PWA-offline--first-5A0FC8?logo=pwa)](https://juegafono.vercel.app)
[![Licencia](https://img.shields.io/badge/licencia-MIT-green)](LICENSE)
[![WCAG](https://img.shields.io/badge/accesibilidad-WCAG%202.2%20AA-blue)](https://www.w3.org/WAI/WCAG22/quickref/)

**Juegáfono** es una aplicación web progresiva (PWA) educativa 
para niñas y niños de 4 a 6 años. A través del sonido, 
los infantes exploran la fauna de las 5 regiones naturales 
de Colombia — Amazonía, Andes, Caribe, Pacífico y Orinoquía — 
escuchando, imitando y jugando con los sonidos de sus animales.

Diseñada para funcionar **100 % sin conexión a internet** 
tras la primera carga, sin registro de usuario, y optimizada 
para dispositivos móviles de gama media y baja.

---

## 🌿 Demo

**[juegafono.vercel.app](https://juegafono.vercel.app)**

Para probar el modo offline: carga la app una vez, 
activa el modo avión, y recarga la página.

---

## 📦 Tecnologías

| Capa | Tecnología |
|------|-----------|
| Framework | React 18 + Vite 5 |
| PWA / Offline | vite-plugin-pwa + Workbox 7 |
| Audio | Howler.js |
| Animaciones | Framer Motion |
| Estilos | Tailwind CSS 3 |
| Accesibilidad | React Aria |
| Persistencia local | Dexie.js (IndexedDB) |
| Testing | Vitest + Playwright |
| Deploy | Vercel |

---

## 🚀 Instalación y desarrollo local

### Requisitos
- Node.js >= 18.x
- npm >= 9.x

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/jonathan-asias/juegafono.git
cd juegafono

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev

# 4. Para probar la PWA con Service Worker activo
npm run build && npm run preview
```

> ⚠️ El Service Worker solo funciona en `npm run preview` 
> o en producción. En `npm run dev` la app funciona 
> pero sin capacidades offline.

---

## 📜 Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor de desarrollo local |
| `npm run dev:https` | Desarrollo con HTTPS local (para probar PWA en dispositivo real) |
| `npm run build` | Build de producción |
| `npm run preview` | Preview del build con Service Worker activo |
| `npm run test` | Tests unitarios con Vitest |
| `npm run test:coverage` | Tests con reporte de cobertura |
| `npm run test:e2e` | Tests end-to-end con Playwright |
| `npm run lint:a11y` | Auditoría de accesibilidad con axe-cli |

---

## 🗺️ Estructura del proyecto
juegafono/
├── public/
│   ├── manifest.json          # Configuración PWA
│   ├── assets/
│   │   ├── audio/             # Piezas sonoras por región
│   │   └── images/            # Ilustraciones e íconos
├── src/
│   ├── features/
│   │   ├── regions/           # Mapa y tarjetas de regiones
│   │   ├── audio/             # Motor de audio offline
│   │   ├── interaction/       # Sección de imitación
│   │   └── game/              # Juego adivina el audio
│   ├── shared/                # Componentes y hooks reutilizables
│   ├── a11y/                  # Sistema de accesibilidad
│   └── styles/                # Tokens de diseño y estilos globales
├── tests/
│   ├── unit/                  # Tests unitarios
│   └── e2e/                   # Tests end-to-end

---

## 🌎 Agregar una nueva región

1. Abre `src/features/regions/regions.data.js`
2. Copia el objeto stub de cualquier región con 
   `status: 'coming-soon'`
3. Rellena todos los campos siguiendo el schema documentado
4. Agrega los archivos de audio en 
   `public/assets/audio/{nombre-region}/`
5. Agrega las imágenes en 
   `public/assets/images/{nombre-region}/`
6. Cambia `status: 'coming-soon'` a `status: 'active'`
7. Corre `npm run build` y verifica que los assets 
   quedan incluidos en el precache de Workbox

---

## ♿ Accesibilidad

El proyecto cumple **WCAG 2.2 nivel AA**. 
Decisiones de implementación destacadas:

| Criterio | Implementación |
|----------|---------------|
| 1.1.1 Contenido no textual | Alt text descriptivo en todas las imágenes |
| 1.4.3 Contraste mínimo | Ratio ≥ 4.5:1 verificado por región |
| 2.1.1 Teclado | Navegación completa sin mouse |
| 2.4.1 Saltar bloques | Skip link como primer elemento del DOM |
| 2.5.5 Tamaño del objetivo | Mínimo 48×48px en todos los controles |
| 4.1.3 Mensajes de estado | ARIA live regions para anuncios dinámicos |

Para correr la auditoría completa:
```bash
npm run build && npm run preview
# En otra terminal:
npm run lint:a11y
```

---

## 🎨 Principios pedagógicos aplicados en el código

1. **Sin puntuación ni métricas** — `GuessTheAudio.jsx` 
   no registra aciertos ni errores acumulados
2. **Celebración incondicional** — `celebrationMessages.js` 
   contiene solo mensajes positivos, verificado por test
3. **Audio como canal principal** — la navegación 
   funciona sin leer texto
4. **Privacidad del infante** — el audio grabado 
   en la sección de imitación se descarta inmediatamente, 
   nunca se almacena
5. **Sin barreras de entrada** — no hay registro, 
   no hay niveles bloqueados, no hay "vidas"

---

## 📱 Offline first

Juegáfono está diseñada para contextos con conectividad 
intermitente o nula, comunes en territorios rurales de Colombia.

**Cómo funciona:**
- En la primera carga, el Service Worker (Workbox) 
  descarga y cachea todos los assets incluyendo los MP3
- Las siguientes aperturas sirven todo desde el cache local
- Las actualizaciones se detectan automáticamente 
  cuando hay conexión disponible
- El estado del juego se guarda en IndexedDB del dispositivo

**Estrategias de cache por tipo de asset:**

| Asset | Estrategia | Caché |
|-------|-----------|-------|
| HTML | NetworkFirst | Siempre actualizado |
| JS / CSS | CacheFirst | `workbox-precache` |
| Imágenes | CacheFirst | `workbox-precache` |
| Audio MP3 | CacheFirst | `juegafono-audio-v1` |

---

## 🤝 Equipo

Proyecto desarrollado por **Vórtico** para la convocatoria 
Territorios de Arte, Juego y Vida 2026.

---

## 📄 Licencia

MIT © 2026 Vórtico

