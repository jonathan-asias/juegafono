import PropTypes from 'prop-types'
import { AnimatePresence, motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

const baseVariants = {
  enter: { opacity: 0, y: 8 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

const reducedVariants = {
  enter: { opacity: 0, y: 0 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 0 },
}

/**
 * Transición suave entre pantallas (fade + slide), respetando reduced motion.
 * @param {{ children: React.ReactNode, routeKey: string }} props
 */
export function PageTransition({ children, routeKey }) {
  const reducedMotion = useReducedMotion()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        className="min-w-0 max-w-full overflow-x-hidden"
        variants={reducedMotion ? reducedVariants : baseVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

PageTransition.propTypes = {
  children: PropTypes.node.isRequired,
  routeKey: PropTypes.string.isRequired,
}

