import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { visualizer } from 'rollup-plugin-visualizer'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * @param {import('vite').PluginOption[]} plugins
 */
function htmlEnvPlugin(env) {
  return {
    name: 'html-env-og',
    transformIndexHtml(html) {
      const base = (env.VITE_APP_PUBLIC_URL || '').trim().replace(/\/$/, '')
      const ogImage = base
        ? `${base}/icons/icon-512x512.png`
        : '/icons/icon-512x512.png'
      const ogUrlBlock = base
        ? `    <meta property="og:url" content="${base}/" />\n    <link rel="canonical" href="${base}/" />`
        : ''
      return html
        .replace(/__OG_IMAGE__/g, ogImage)
        .replace(/__OG_SITE_NAME__/g, 'Juegáfono')
        .replace(
          /__OG_DESC__/g,
          'Exploración sonora de la fauna colombiana para primera infancia, con acompañamiento adulto.',
        )
        .replace(/__OG_URL_BLOCK__/g, ogUrlBlock)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isHttps = env.VITE_DEV_HTTPS === '1'
  const analyze = process.env.ANALYZE === '1' || process.env.ANALYZE === 'true'

  return {
    plugins: [
      react(),
      ...(isHttps ? [basicSsl()] : []),
      htmlEnvPlugin(env),
      ...(analyze
        ? [
            visualizer({
              filename: 'dist/stats.html',
              gzipSize: true,
              brotliSize: true,
              open: false,
            }),
          ]
        : []),
      VitePWA({
        registerType: 'autoUpdate',
        /** El registro lo hace `UpdateNotification` con `workbox-window` (sin script duplicado). */
        injectRegister: false,
        includeAssets: [
          'icons/favicon.svg',
          'icons/icon-192x192.png',
          'icons/icon-512x512.png',
          'icons/maskable-192x192.png',
          'icons/maskable-512x512.png',
          'icons/apple-touch-icon.png',
        ],
        workbox: {
          maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/assets\//, /^\/manifest\.webmanifest$/],
          globPatterns: [
            '**/*.{js,css,html,ico,svg,webmanifest,txt}',
            'icons/*.{png,svg,ico}',
            'assets/audio/**/*.{mp3,ogg,wav,m4a,aac,webm}',
            'assets/images/**/*.{png,jpg,jpeg,webp,svg}',
          ],
          runtimeCaching: [
            {
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pages',
                networkTimeoutSeconds: 3,
                expiration: { maxEntries: 20, maxAgeSeconds: 7 * 24 * 60 * 60 },
              },
            },
            {
              urlPattern: ({ url }) =>
                url.pathname.startsWith('/assets/audio/') &&
                /\.(mp3|ogg|wav|m4a|aac|webm)$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'audio',
                rangeRequests: true,
                expiration: { maxEntries: 80, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
            {
              urlPattern: ({ url }) =>
                url.pathname.startsWith('/assets/images/') &&
                /\.(png|jpg|jpeg|webp|svg)$/i.test(url.pathname),
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'images',
                expiration: { maxEntries: 120, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
            {
              urlPattern: ({ url }) =>
                url.pathname.startsWith('/assets/printables/') &&
                /\.pdf$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'printables',
                expiration: { maxEntries: 20, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
          ],
        },
        manifest: {
          name: 'Juegáfono',
          short_name: 'Juegáfono',
          description: 'Exploración sonora para primera infancia (Colombia).',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          background_color: '#1B4332',
          theme_color: '#2D6A4F',
          lang: 'es',
          categories: ['education', 'kids', 'music'],
          icons: [
            {
              src: '/icons/icon-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/icons/icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: '/icons/maskable-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: '/icons/maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: '/icons/icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'Pantalla principal: mapa de regiones',
            },
          ],
        },
      }),
    ],
    server: isHttps
      ? {
          https: true,
          host: true,
        }
      : {},
  }
})
