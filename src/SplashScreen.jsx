import { useCallback, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const BLADES = [
  { i: 0, z: 1, className: 'blade blade--blue' },
  { i: 1, z: 2, className: 'blade blade--green' },
  { i: 2, z: 3, className: 'blade blade--yellow' },
  { i: 3, z: 4, className: 'blade blade--red' },
  { i: 4, z: 5, className: 'blade blade--white' },
]

export default function SplashScreen() {
  const reduce = useReducedMotion()
  const [hidden, setHidden] = useState(false)

  const handleAnimationEnd = useCallback((e) => {
    if (e.animationName === 'shutterFiveBlades') setHidden(true)
  }, [])

  return (
    <motion.div
      className="absolute inset-0 grid place-items-center px-4 bg-black z-50 overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      aria-label="Cargando Not Delay"
      role="status"
    >
      {/* Diafragma mecánico de 5 láminas */}
      <div
        className={`shutter-overlay ${reduce ? 'is-reduced' : 'is-active'} ${hidden ? 'is-hidden' : ''}`}
        aria-hidden="true"
        onAnimationEnd={handleAnimationEnd}
      >
        {BLADES.map((b) => (
          <div key={b.i} className="blade-slot" style={{ '--i': b.i, zIndex: b.z }}>
            <div className={b.className} />
          </div>
        ))}

        {/* Logo sobre la lámina blanca */}
        <div className="shutter-logo">
          <div className="font-black leading-[0.82] tracking-tight text-4xl sm:text-5xl md:text-6xl lg:text-7xl">
            <div>not</div>
            <div>delay<span className="text-[#E60012]">.</span></div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
