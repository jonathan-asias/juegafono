import { useCallback, useEffect, useRef, useState } from 'react'
import { Workbox } from 'workbox-window'
import { useOfflineStatus } from '../hooks/useOfflineStatus.js'

function serviceWorkerScriptURL() {
  const base = import.meta.env.BASE_URL ?? '/'
  return base.endsWith('/') ? `${base}sw.js` : `${base}/sw.js`
}

function SparkIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 2l1.2 5.2L18 8.4l-4.4 2.2L12 16l-1.6-5.4L6 8.4l4.8-1.2L12 2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 14.5l.6 2.6 2.4.6-2.4.6-.6 2.6-.6-2.6-2.4-.6 2.4-.6.6-2.6z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Banner cuando hay un service worker nuevo en espera (actualización).
 * No se muestra en la primera instalación (`waiting` con `isUpdate === false`).
 */
export function UpdateNotification() {
  const { isOnline } = useOfflineStatus()
  const [updatePending, setUpdatePending] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const wbRef = useRef(null)

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined

    const existing = globalThis.__JUEGAFONO_WB__
    const wb = existing ?? new Workbox(serviceWorkerScriptURL())
    wbRef.current = wb

    const onWaiting = (event) => {
      if (!event.isUpdate) return
      setDismissed(false)
      setUpdatePending(true)
    }

    wb.addEventListener('waiting', onWaiting)

    // Si `main.jsx` ya registró, no duplicamos el registro aquí.
    if (!existing) {
      wb.register({ immediate: true }).catch(() => {
        // Sin SW (p. ej. dev) o registro fallido: no mostrar banner.
      })
    }

    return () => {
      wb.removeEventListener('waiting', onWaiting)
      wbRef.current = null
    }
  }, [])

  const onUpdateNow = useCallback(() => {
    wbRef.current?.messageSkipWaiting()
    window.location.reload()
  }, [])

  const onDismiss = useCallback(() => {
    setDismissed(true)
  }, [])

  const show = updatePending && !dismissed && isOnline

  if (!show) return null

  return (
    <div
      className="fixed left-0 right-0 top-4 z-[60] px-5"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        className="texture-grain mx-auto flex w-full max-w-full min-w-0 flex-col gap-3 rounded-xl border p-4 sm:max-w-3xl sm:flex-row sm:items-center sm:justify-between sm:gap-4"
        style={{
          borderRadius: 'var(--radius-xl)',
          borderColor: 'rgba(44,36,22,0.12)',
          backgroundColor: 'var(--color-bg-card)',
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--color-amazonia-light)',
              color: 'var(--color-amazonia-dark)',
            }}
            aria-hidden="true"
          >
            <SparkIcon />
          </span>

          <div className="min-w-0">
            <p className="font-body text-small font-semibold text-ink">
              Hay una versión nueva disponible
            </p>
            <p className="mt-0.5 font-body text-small text-ink-soft">
              Actualiza para tener mejoras y correcciones.
            </p>
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap sm:justify-end">
          <button
            type="button"
            onClick={onUpdateNow}
            className="min-h-12 rounded-full bg-ink px-5 py-2 font-body text-small font-medium text-bg-base transition-opacity duration-200 hover:opacity-85 focus-visible:opacity-85"
          >
            Actualizar
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="min-h-12 rounded-full border px-4 py-2 font-body text-small font-medium text-ink transition-opacity duration-200 hover:opacity-85"
            style={{
              borderColor: 'rgba(44,36,22,0.18)',
              backgroundColor: 'transparent',
            }}
            aria-label="Cerrar aviso de actualización"
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  )
}
