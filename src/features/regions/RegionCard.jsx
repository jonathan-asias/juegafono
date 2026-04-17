import { motion, useReducedMotion } from 'framer-motion'
import { useButton } from '@react-aria/button'
import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useRegionProgress } from '../../shared/utils/storage.js'

/**
 * Tarjeta de región (home).
 * @param {{ region: import('./regions.data.js').Region, onSelect: () => void }} props
 */
export function RegionCard({ region, onSelect }) {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()
  const { visited, markVisited } = useRegionProgress(region.slug)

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
      className="relative w-full overflow-hidden rounded-2xl border border-stone-200/60 text-left shadow-sm focus:outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2"
      style={{
        backgroundColor: `var(${region.colorVarLight})`,
        outlineColor: `var(${region.colorVar})`,
      }}
      whileHover={reduceMotion ? undefined : { scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="text-5xl leading-none" role="img" aria-hidden="true">
            {region.emoji}
          </span>
          <span
            className="flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              color: `var(${region.colorVar})`,
              backgroundColor: 'rgba(255,255,255,0.65)',
            }}
          >
            {visited ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: `var(${region.colorVar})`, opacity: 0.55 }}
              />
            ) : null}
            {region.available ? 'Disponible' : 'Próximamente'}
          </span>
        </div>

        <h2
          className="mt-3 text-xl font-bold"
          style={{ color: `var(${region.colorVar})` }}
        >
          {region.name}
        </h2>
        <p className="mt-2 text-sm text-stone-700">{region.shortDescription}</p>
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
    colorVar: PropTypes.string.isRequired,
    colorVarLight: PropTypes.string.isRequired,
    shortDescription: PropTypes.string.isRequired,
  }).isRequired,
  onSelect: PropTypes.func.isRequired,
}
