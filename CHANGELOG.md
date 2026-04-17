# Changelog

Todos los cambios notables de este proyecto se documentan aquí.

El formato está inspirado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).

## [0.1.0] — 2026-04-16

### Añadido

- PWA offline-first con `vite-plugin-pwa`, Workbox (precache de shell, audio, imágenes; runtime para navegación y PDFs).
- Mapa de cinco regiones naturales de Colombia; contenido completo de **Amazonía** (fauna, audio, juego “adivina el sonido”, imitación de sonidos).
- Motor de audio con Howler; botón de sonido con animación de onda accesible.
- Sección de imitación con micrófono, visualización por canvas + `AnalyserNode`, mensajes de celebración editables y fallback corporal si no hay micrófono.
- Persistencia local anónima (Dexie) para “región visitada” y primera vez en el juego, sin puntuaciones ni gamificación.
- Accesibilidad: proveedor global, anunciador en vivo, auditoría con axe en desarrollo, contraste y foco visible.
- Tests: Vitest + Testing Library (audio, grabación, juego, mensajes); Playwright (offline, ciclo de juego, axe E2E, objetivos táctiles 48px).
- Documentación de demo, README y scripts de análisis y cobertura.
- Fase final: README para convocatoria, `DEMO_CHECKLIST.md`, `CHANGELOG.md`, `.env.example`, meta Open Graph, manifiesto con `screenshots`, scripts `dev:https`, `build:analyze`, `test:coverage`, `test:e2e`, `lint:a11y`; ajustes de splash sin animación automática y cobertura Vitest con `@vitest/coverage-v8`.

### Notas

- Las regiones distintas de Amazonía aparecen como “Próximamente” con diálogo informativo (sin navegación al detalle).

[0.1.0]: #
