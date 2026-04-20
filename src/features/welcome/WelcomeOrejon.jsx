import { AnimatePresence, motion, useReducedMotion as useFramerReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { setAppSetting } from '../../shared/utils/storage.js'
import { playWelcomeSound } from './welcomeSounds.js'

export const SEQUENCE_TIMING = {
  msg1: { show: 0, hide: 4000 },
  msg2: { show: 4500, hide: 9000 },
  msg3: { show: 9500, hide: null },
  buttonDelay: 10000,
}

const MESSAGES = [
  '¡Hola! Soy El Orejón 👂',
  'Juntos vamos a escuchar los sonidos increíbles de Colombia 🌿',
  '¿Listo para explorar? 🎵',
]

const OREJON_IMAGES = [
  '/assets/images/orejon-idle.png',
  '/assets/images/orejon-whisper.png',
  '/assets/images/orejon-celebrate.png',
]

function bubbleVariants() {
  return {
    initial: { opacity: 0, scale: 0.85, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  }
}

export default function WelcomeOrejon({
  onDone,
  defaultCollapsed = false,
}) {
  const reduceMotionFramer = useFramerReducedMotion()
  const [currentMessage, setCurrentMessage] = useState(/** @type {0|1|2} */ (0))
  const showButton = currentMessage === 2

  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  useEffect(() => {
    setCollapsed(defaultCollapsed)
  }, [defaultCollapsed])

  const [bumpKey, setBumpKey] = useState(0)
  const [jumping, setJumping] = useState(false)

  const [orejonSrc, setOrejonSrc] = useState(OREJON_IMAGES[0])
  const [orejonOpacity, setOrejonOpacity] = useState(1)
  const orejonTimersRef = useRef(/** @type {number[]} */ ([]))
  const orejonSeqRef = useRef(0)

  const clearOrejonTimers = useCallback(() => {
    orejonTimersRef.current.forEach((id) => {
      window.clearTimeout(id)
      window.cancelAnimationFrame(id)
    })
    orejonTimersRef.current = []
  }, [])

  useEffect(() => {
    if (collapsed) return

    const nextSrc = OREJON_IMAGES[currentMessage] ?? OREJON_IMAGES[0]

    if (reduceMotionFramer) {
      setOrejonSrc(nextSrc)
      setOrejonOpacity(1)
      return undefined
    }

    const seq = (orejonSeqRef.current += 1)
    clearOrejonTimers()

    setOrejonOpacity(0)
    const t1 = window.setTimeout(() => {
      if (orejonSeqRef.current !== seq) return
      const raf1 = window.requestAnimationFrame(() => {
        if (orejonSeqRef.current !== seq) return
        setOrejonSrc(nextSrc)
        const raf2 = window.requestAnimationFrame(() => {
          if (orejonSeqRef.current !== seq) return
          setOrejonOpacity(1)
        })
        orejonTimersRef.current.push(raf2)
      })
      orejonTimersRef.current.push(raf1)
    }, 200)
    orejonTimersRef.current.push(t1)

    return () => {
      clearOrejonTimers()
    }
  }, [clearOrejonTimers, collapsed, currentMessage, reduceMotionFramer])

  useEffect(() => {
    if (collapsed) return
    playWelcomeSound('pop')
    setBumpKey((k) => k + 1)
  }, [collapsed, currentMessage])

  const onTapOrejon = useCallback(() => {
    playWelcomeSound('tap')
    if (reduceMotionFramer) return
    setJumping(true)
    window.setTimeout(() => setJumping(false), 320)
  }, [reduceMotionFramer])

  const onExplore = useCallback(async () => {
    playWelcomeSound('whoosh')
    await setAppSetting('hasSeenWelcome', true)
    await setAppSetting('welcomePanelCollapsed', true)
    onDone()
  }, [onDone])

  const onSkip = useCallback(async () => {
    await setAppSetting('hasSeenWelcome', true)
    await setAppSetting('welcomePanelCollapsed', true)
    onDone()
  }, [onDone])

  const messageText = MESSAGES[currentMessage]
  const canPrev = currentMessage > 0
  const canNext = currentMessage < 2

  return (
    <section
      role="region"
      aria-label="Presentación de Juegáfono"
      className="texture-grain w-full max-w-full rounded-xl border"
      style={{
        borderRadius: 'var(--radius-xl)',
        borderColor: 'rgba(44,36,22,0.12)',
        backgroundColor: 'var(--color-bg-card)',
      }}
    >
      <header className="flex items-start justify-between gap-3 border-b px-lg py-md" style={{ borderColor: 'rgba(44,36,22,0.1)' }}>
        <div className="min-w-0">
          <p className="font-display text-h2 font-semibold text-ink">El Orejón</p>
          <p className="mt-xs font-body text-small text-ink-soft">
            Una bienvenida corta para empezar con calma.
          </p>
        </div>

        <button
          type="button"
          className="min-h-12 shrink-0 rounded-full border px-4 py-2 font-body text-[0.8rem] font-medium transition-opacity duration-200 hover:opacity-85"
          style={{
            color: 'var(--color-ink-muted)',
            borderColor: 'var(--color-ink-muted)',
            backgroundColor: 'transparent',
          }}
          aria-expanded={!collapsed}
          aria-controls="welcome-orejon-body"
          onClick={async () => {
            const next = !collapsed
            setCollapsed(next)
            await setAppSetting('welcomePanelCollapsed', next)
          }}
        >
          {collapsed ? 'Mostrar' : 'Ocultar'}
        </button>
      </header>

      <div id="welcome-orejon-body" className={collapsed ? 'hidden' : 'block min-w-0 p-lg'}>
        <div className="relative mx-auto flex w-full min-w-0 max-w-md flex-col items-center justify-center">
          <div
            className="relative mb-10 w-full min-w-0 max-w-full pb-3"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={messageText}
                className="relative mx-auto w-full min-w-0 max-w-[min(100%,320px)]"
                variants={bubbleVariants()}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <div
                  className="relative mx-auto min-w-0 w-full max-w-full border p-4 text-center"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: 'var(--color-amazonia-mid)',
                    borderWidth: 2,
                    borderRadius: 'var(--radius-xl)',
                    boxShadow: '0 4px 16px rgba(44,36,22,0.1)',
                  }}
                >
                  <p
                    className="break-words font-display"
                    style={{
                      fontSize: 'clamp(1rem, 4vw, 1.25rem)',
                      color: 'var(--color-ink)',
                      lineHeight: 1.4,
                    }}
                  >
                    {messageText}
                  </p>
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      bottom: -12,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 0,
                      height: 0,
                      border: '12px solid transparent',
                      borderTopColor: '#FFFFFF',
                    }}
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div
            key={bumpKey}
            className="relative flex w-full max-w-full justify-center px-1"
            initial={false}
            animate={reduceMotionFramer ? { y: 0 } : { y: [0, -8, 0] }}
            transition={reduceMotionFramer ? { duration: 0 } : { duration: 0.4, ease: 'easeOut' }}
          >
            <motion.img
              src={orejonSrc}
              alt="El Orejón, mascota de Juegáfono, un ser con orejas enormes"
              className="select-none w-[220px] h-[220px] sm:w-[240px] sm:h-[240px] lg:w-[280px] lg:h-[280px]"
              style={{
                userSelect: 'none',
                WebkitUserSelect: 'none',
                touchAction: 'manipulation',
                opacity: orejonOpacity,
                transition: reduceMotionFramer ? 'none' : 'opacity 200ms ease-out',
              }}
              animate={
                reduceMotionFramer
                  ? undefined
                  : {
                      rotate: [-3, 3, -3],
                      y: jumping ? [-16, 0] : 0,
                    }
              }
              transition={
                jumping
                  ? { type: 'spring', stiffness: 420, damping: 18 }
                  : { duration: 3, ease: 'easeInOut', repeat: Infinity }
              }
              onClick={onTapOrejon}
              onTouchStart={onTapOrejon}
            />
          </motion.div>

          <div className="mt-md flex w-full items-center justify-between gap-2">
            <button
              type="button"
              className="min-h-12 rounded-full border px-4 py-2 font-body text-small font-medium text-ink transition-opacity duration-200 hover:opacity-85 disabled:opacity-40"
              style={{ borderColor: 'rgba(44,36,22,0.18)', backgroundColor: 'transparent' }}
              onClick={() => {
                if (!canPrev) return
                setCurrentMessage((i) => /** @type {0|1|2} */ (i - 1))
              }}
              aria-label="Ver mensaje anterior"
              disabled={!canPrev}
            >
              ←
            </button>

            <div className="font-body text-small text-ink-muted" aria-hidden="true">
              {currentMessage + 1}/3
            </div>

            <button
              type="button"
              className="min-h-12 rounded-full border px-4 py-2 font-body text-small font-medium text-ink transition-opacity duration-200 hover:opacity-85 disabled:opacity-40"
              style={{ borderColor: 'rgba(44,36,22,0.18)', backgroundColor: 'transparent' }}
              onClick={() => {
                if (!canNext) return
                setCurrentMessage((i) => /** @type {0|1|2} */ (i + 1))
              }}
              aria-label="Ver siguiente mensaje"
              disabled={!canNext}
            >
              →
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showButton ? (
              <motion.button
                type="button"
                className="mt-lg h-14 w-full max-w-[280px] rounded-full font-display text-[1.1rem] font-semibold"
                style={{
                  backgroundColor: 'var(--color-amazonia-dark)',
                  color: 'var(--color-bg-base)',
                }}
                aria-label="Comenzar a explorar las regiones de Colombia"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: 'easeOut', delay: 0.5 }}
                whileHover={reduceMotionFramer ? undefined : { opacity: 0.88, y: -2 }}
                whileTap={reduceMotionFramer ? undefined : { scale: 0.97 }}
                onClick={onExplore}
              >
                ¡Vamos a explorar!
              </motion.button>
            ) : null}
          </AnimatePresence>

          <button
            type="button"
            className="mt-md min-h-12 w-full max-w-[280px] rounded-full border px-5 py-3 font-body text-small font-medium text-ink transition-opacity duration-200 hover:opacity-85"
            style={{ borderColor: 'rgba(44,36,22,0.18)', backgroundColor: 'transparent' }}
            onClick={onSkip}
            aria-label="Saltar introducción e ir a las regiones"
          >
            Saltar
          </button>
        </div>
      </div>
    </section>
  )
}

WelcomeOrejon.propTypes = {
  onDone: PropTypes.func.isRequired,
  defaultCollapsed: PropTypes.bool,
}

