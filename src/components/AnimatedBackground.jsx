import { motion, useReducedMotion } from 'framer-motion'

export default function AnimatedBackground() {
  const reduce = useReducedMotion()
  const anim = (scaleTo, opacityTo, duration, delay = 0) =>
    reduce
      ? undefined
      : {
          scale: [1, scaleTo, 1],
          opacity: [0.3, opacityTo, 0.3],
          transition: { duration, repeat: Infinity, delay }
        }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black" aria-hidden="true">
      <motion.div
        className="absolute -top-32 -left-32 w-64 h-64 rounded-full"
        style={{ background: 'radial-gradient(circle, #64AEC5 0%, transparent 70%)' }}
        animate={anim(1.1, 0.4, 8)}
      />
      <motion.div
        className="absolute -top-32 -right-32 w-64 h-64 rounded-full"
        style={{ background: 'radial-gradient(circle, #7F5DC9 0%, transparent 70%)' }}
        animate={anim(1.15, 0.45, 9, 1)}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 w-64 h-64 rounded-full"
        style={{ background: 'radial-gradient(circle, #DB4E40 0%, transparent 70%)' }}
        animate={anim(1.12, 0.42, 10, 2)}
      />
      <motion.div
        className="absolute -bottom-32 -right-32 w-64 h-64 rounded-full"
        style={{ background: 'radial-gradient(circle, #7EAB74 0%, transparent 70%)' }}
        animate={anim(1.08, 0.38, 11, 3)}
      />
      <motion.div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full"
        style={{ background: 'radial-gradient(circle, #EAB04B 0%, transparent 70%)' }}
        animate={reduce ? undefined : { scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }}
        transition={reduce ? undefined : { duration: 7, repeat: Infinity, delay: 0.5 }}
      />
    </div>
  )
}
