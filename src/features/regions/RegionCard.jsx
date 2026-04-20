import { motion, useReducedMotion } from 'framer-motion'
import { useButton } from '@react-aria/button'
import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useRegionProgress } from '../../shared/utils/storage.js'

function regionVar(slug, tone) {
  return `var(--color-${slug}-${tone})`
}

function animalEmoji(animalId) {
  const id = (animalId ?? '').toLowerCase()
  if (id.includes('delfin')) return '🐬'
  if (id.includes('rana')) return '🐸'
  if (id.includes('condor')) return '🦅'
  if (id.includes('guacamaya')) return '🦜'
  return '🐾'
}

/**
 * Tarjeta de región (home).
 * @param {{ region: import('./regions.data.js').Region, onSelect: () => void }} props
 */
export function RegionCard({ region, onSelect }) {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()
  const { visited, markVisited } = useRegionProgress(region.slug)
  const representative = region.animals.find((a) => a.type === 'representativo')
  const chipAnimals = region.animals.slice(0, 2)

  const { buttonProps } = useButton(
    {
      onPress: async () => {
        if (region.available) {
          await markVisited()
          onSelect()
          return
        }
        onSelect()
      },
      'aria-label': region.available
        ? `Explorar región ${region.name}`
        : `${region.name}, próximamente`,
    },
    ref,
  )

  return (
    <motion.button
      {...buttonProps}
      ref={ref}
      type="button"
      title={region.available ? undefined : 'Próximamente: estamos preparando esta región.'}
      className={[
        'texture-grain relative min-h-[280px] w-full max-w-full min-w-0 overflow-hidden text-left',
        'rounded-xl border-[2.5px] p-lg focus:outline-none',
        region.available ? '' : 'opacity-50',
      ].join(' ')}
      style={{
        borderRadius: 'var(--radius-xl)',
        backgroundColor: regionVar(region.slug, 'light'),
        borderColor: regionVar(region.slug, 'mid'),
        ...(region.imageSrc
          ? {
              backgroundImage: `url(${region.imageSrc})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : null),
      }}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -4,
              borderColor: regionVar(region.slug, 'dark'),
              boxShadow:
                '0 8px 24px color-mix(in srgb, ' +
                regionVar(region.slug, 'mid') +
                ' 25%, transparent)',
            }
      }
      whileFocus={
        reduceMotion
          ? undefined
          : {
              y: -4,
              borderColor: regionVar(region.slug, 'dark'),
              boxShadow:
                '0 8px 24px color-mix(in srgb, ' +
                regionVar(region.slug, 'mid') +
                ' 25%, transparent)',
            }
      }
      onHoverStart={() => {}}
      onHoverEnd={() => {}}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {region.imageSrc ? (
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundColor: `color-mix(in srgb, ${regionVar(region.slug, 'light')} 20%, transparent)`,
          }}
        />
      ) : null}

      {visited ? (
        <span
          aria-hidden="true"
          className="absolute left-4 top-4 h-2 w-2 rounded-full"
          style={{ backgroundColor: regionVar(region.slug, 'accent') }}
        />
      ) : null}

      {!region.available ? (
        <span
          className="absolute right-4 top-4 rounded-full px-3 py-1 font-body text-[0.7rem]"
          style={{
            backgroundColor: 'rgba(44,36,22,0.7)',
            color: 'var(--color-bg-base)',
          }}
        >
          Próximamente
        </span>
      ) : null}

      <div className="relative flex h-full flex-col justify-between gap-lg">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
            aria-hidden="true"
            style={{
              backgroundColor: 'rgba(253,246,236,0.78)',
              color: regionVar(region.slug, 'dark'),
            }}
          >
            <span className="text-2xl leading-none">{animalEmoji(representative?.id)}</span>
          </div>

          {representative?.scientificName ? (
            <span
              className="min-w-0 max-w-[min(100%,14rem)] truncate rounded-full px-3 py-1 text-right font-body text-[0.7rem] italic"
              style={{
                backgroundColor: 'rgba(253,246,236,0.82)',
                color: 'var(--color-ink-soft)',
                border: '1px solid rgba(44,36,22,0.08)',
              }}
              title={representative.scientificName}
            >
              {representative.scientificName}
            </span>
          ) : null}
        </div>

        <div
          className="texture-grain shrink-0 rounded-xl border p-md"
          style={{
            borderRadius: 'var(--radius-lg)',
            borderColor: 'rgba(44,36,22,0.12)',
            backgroundColor: 'rgba(253,246,236,0.9)',
          }}
        >
          <h2
            className="font-display text-h2 font-bold"
            style={{ color: regionVar(region.slug, 'dark') }}
          >
            {region.name}
          </h2>
          <p className="mt-xs font-body text-small text-ink-soft">
            <span
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {region.shortDescription}
            </span>
          </p>

          <div className="mt-md flex flex-wrap gap-2">
            {chipAnimals.map((a) => (
              <span
                key={a.id}
                className="rounded-full px-3 py-1 font-body text-[0.75rem]"
                style={{
                  backgroundColor: `color-mix(in srgb, ${regionVar(region.slug, 'mid')} 12%, rgba(253,246,236,0.95))`,
                  color: regionVar(region.slug, 'dark'),
                  border: '1px solid rgba(44,36,22,0.06)',
                }}
              >
                {a.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.button>
  )
}

RegionCard.propTypes = {
  region: PropTypes.shape({
    id: PropTypes.string.isRequired,
    slug: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    emoji: PropTypes.string.isRequired,
    available: PropTypes.bool.isRequired,
    imageSrc: PropTypes.string,
    shortDescription: PropTypes.string.isRequired,
    animals: PropTypes.array.isRequired,
  }).isRequired,
  onSelect: PropTypes.func.isRequired,
}
