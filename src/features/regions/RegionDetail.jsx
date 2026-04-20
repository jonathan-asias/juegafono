import PropTypes from 'prop-types'
import { motion } from 'framer-motion'
import { getRegionBySlug } from './regions.data.js'
import { AudioPlayer } from '../audio/AudioPlayer.jsx'
import { SoundImitation } from '../interaction/SoundImitation.jsx'
import { GuessTheAudio } from '../game/GuessTheAudio.jsx'
import { ProgressIndicator } from '../../shared/components/ProgressIndicator.jsx'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'

function regionVar(slug, tone) {
  return `var(--color-${slug}-${tone})`
}

function WavySeparator({ slug }) {
  return (
    <div className="my-xl max-w-full overflow-x-hidden" aria-hidden="true">
      <svg
        width="100%"
        height="22"
        viewBox="0 0 1200 22"
        preserveAspectRatio="none"
      >
        <path
          d="M0 11 C 80 2, 160 20, 240 11 S 400 2, 480 11 S 640 20, 720 11 S 880 2, 960 11 S 1120 20, 1200 11"
          fill="none"
          stroke={regionVar(slug, 'mid')}
          strokeOpacity="0.3"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

WavySeparator.propTypes = {
  slug: PropTypes.string.isRequired,
}

function SectionHeader({ slug, number, title }) {
  return (
    <div className="relative max-w-full overflow-x-hidden">
      <div
        className="pointer-events-none absolute -top-10 left-0 font-display text-[6rem] leading-none"
        style={{
          color: regionVar(slug, 'light'),
          opacity: 0.4,
        }}
        aria-hidden="true"
      >
        {number}
      </div>
      <h2 className="relative font-display text-h2 font-semibold text-ink">
        {title}
      </h2>
    </div>
  )
}

SectionHeader.propTypes = {
  slug: PropTypes.string.isRequired,
  number: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
}

/**
 * Pantalla de región: ESCUCHA → IMITA → JUEGA (scroll natural).
 * @param {{ slug: string, onBack: () => void }} props
 */
export function RegionDetail({ slug, onBack }) {
  const region = getRegionBySlug(slug)
  const reducedMotion = useReducedMotion()

  if (!region) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p>No se encontró la región.</p>
        <button type="button" className="mt-4 underline" onClick={onBack}>
          Volver
        </button>
      </div>
    )
  }

  const escuchaId = `section-escucha-${region.id}`
  const imitaId = `section-imita-${region.id}`
  const juegaId = `section-juega-${region.id}`

  return (
    <div className="mx-auto min-w-0 max-w-6xl">
      <div
        className="texture-grain relative min-w-0 px-5"
        style={{
          backgroundColor: regionVar(region.slug, 'light'),
          minHeight: '40vh',
          ...(region.imageSrc
            ? {
                backgroundImage: `url(${region.imageSrc})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : null),
        }}
      >
        {region.imageSrc ? (
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              backgroundColor: 'rgba(250,240,230,0.2)',
            }}
          />
        ) : null}



        <div className="flex min-h-[40vh] flex-col items-center justify-center pb-lg pt-24 text-center">
          <div
            className="texture-grain w-full max-w-2xl rounded-xl border px-lg py-lg"
            style={{
              borderRadius: 'var(--radius-xl)',
              borderColor: 'rgba(44,36,22,0.12)',
              backgroundColor: 'rgba(253,246,236,0.9)',
            }}
          >
            <h1 className="break-words font-display text-hero font-semibold text-ink">
              {region.name}
            </h1>
            <p className="mt-sm break-words font-body text-body text-ink-soft">
              {region.longDescription}
            </p>
          </div>

          <motion.button
            type="button"
            className="mt-md flex flex-col items-center gap-1 font-body text-small"
            initial={false}
            animate={
              reducedMotion
                ? { opacity: 0.9 }
                : { opacity: [0.55, 0.95, 0.55], y: [0, 6, 0] }
            }
            transition={
              reducedMotion
                ? { duration: 0.2 }
                : { duration: 1.2, ease: 'easeInOut', repeat: Infinity }
            }
            style={{
              color: 'rgba(255,255,255,0.92)',
              background: 'transparent',
              border: '0',
              padding: 0,
            }}
            aria-label="Ir a la sección Escucha"
            onClick={() => {
              const el = document.getElementById(escuchaId)
              el?.scrollIntoView({
                behavior: reducedMotion ? 'auto' : 'smooth',
                block: 'start',
              })
            }}
          >
            <span style={{ lineHeight: 1 }}>↓</span>
            <motion.span
              style={{ fontSize: '0.75rem' }}
              aria-hidden="true"
              initial={false}
              animate={reducedMotion ? { opacity: 1 } : { opacity: [0.7, 1, 0.7] }}
              transition={
                reducedMotion
                  ? { duration: 0.2 }
                  : { duration: 1.1, ease: 'easeInOut', repeat: Infinity }
              }
            >
              Desliza para ver más
            </motion.span>
          </motion.button>
        </div>
      </div>

      <div className="min-w-0 px-5 lg:px-xl">
        <div className="pt-lg">
          <ProgressIndicator />
        </div>

        <WavySeparator slug={region.slug} />

        <section
          id={escuchaId}
          className="scroll-mt-24"
          aria-labelledby={`${escuchaId}-title`}
        >
          <div id={`${escuchaId}-title`}>
            <SectionHeader slug={region.slug} number="01" title="Escucha" />
          </div>
          <p className="mt-sm break-words font-body text-body text-ink-soft">
            {region.soundscape}
          </p>
          <div className="mt-lg">
            <AudioPlayer region={region} />
          </div>
        </section>

        <WavySeparator slug={region.slug} />

        <section
          id={imitaId}
          className="scroll-mt-24"
          aria-labelledby={`${imitaId}-title`}
        >
          <div id={`${imitaId}-title`}>
            <SectionHeader slug={region.slug} number="02" title="Imita" />
          </div>
          <div className="mt-lg">
            <SoundImitation
              animal={region.animals.find((a) => a.type === 'representativo')}
              regionSlug={region.slug}
            />
          </div>
        </section>

        <WavySeparator slug={region.slug} />

        <section
          id={juegaId}
          className="pb-2xl scroll-mt-24"
          aria-labelledby={`${juegaId}-title`}
        >
          <div id={`${juegaId}-title`}>
            <SectionHeader slug={region.slug} number="03" title="Juega" />
          </div>
          <div className="mt-lg">
            <GuessTheAudio region={region} />
          </div>
        </section>
      </div>
    </div>
  )
}

RegionDetail.propTypes = {
  slug: PropTypes.string.isRequired,
  onBack: PropTypes.func.isRequired,
}
