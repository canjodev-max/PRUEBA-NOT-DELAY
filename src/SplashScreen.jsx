import { motion, useReducedMotion } from 'framer-motion'

export default function SplashScreen() {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="absolute inset-0 grid place-items-center px-4 bg-black z-50 overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      aria-label="Cargando Not Delay"
      role="status"
    >
      {/* Diafragma mecánico */}
      <div className={`shutter-overlay ${reduce ? 'is-reduced' : 'is-active'}`} aria-hidden="true">
        <div className="blade blade-top" />
        <div className="blade blade-right" />
        <div className="blade blade-bottom" />
        <div className="blade blade-left" />
      </div>

      {/* Texto central */}
      <div className="relative z-20 flex flex-col items-start justify-center select-none">
        <motion.h1
          initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.2 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white text-left leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]"
        >
          not
        </motion.h1>
        <div className="flex items-baseline">
          <motion.h1
            initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.35 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white text-left leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]"
          >
            delay
          </motion.h1>
          <motion.span
            initial={reduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.5 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]"
          >
            .
          </motion.span>
        </div>
        <motion.p
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.8 }}
          className="mt-4 text-xs sm:text-sm tracking-[0.35em] uppercase text-white/80 font-semibold"
        >
          Not Delay
        </motion.p>
      </div>
    </motion.div>
  )
}
