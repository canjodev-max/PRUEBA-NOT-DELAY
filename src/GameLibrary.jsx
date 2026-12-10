import { motion } from 'framer-motion'

const JUEGO = {
  id: 2,
  name: '¡EY, VOS!',
  icon: '🎯',
  functions: [
    { id: 1, name: 'Dado', icon: '🎲', component: 'dado' },
    { id: 2, name: 'Cronómetro', icon: '⏱️', component: 'cronometro' },
    { id: 3, name: 'Manual', icon: '📖', component: 'manualeyos' }
  ]
}

const RED = '#E60012'
const BLUE = '#0038FF'
const YELLOW = '#FFCC00'
const GREEN = '#00B140'

const headline = [
  { char: '¡', color: RED },
  { char: 'E', color: BLUE },
  { char: 'Y', color: YELLOW },
  { char: ' ', color: 'transparent' },
  { char: 'V', color: RED },
  { char: 'O', color: BLUE },
  { char: 'S', color: YELLOW },
  { char: '!', color: GREEN }
]

// Una sola pieza diagonal por esquina, con los mismos colores que el fondo.
const corners = [
  { pos: 'top-0 left-0', size: 'h-24 w-28 sm:h-28 sm:w-32', color: RED, clip: 'polygon(0 0, 100% 0, 0 100%)' },
  { pos: 'top-0 right-0', size: 'h-24 w-28 sm:h-28 sm:w-32', color: BLUE, clip: 'polygon(0 0, 100% 0, 100% 100%)' },
  { pos: 'bottom-0 right-0', size: 'h-24 w-28 sm:h-28 sm:w-32', color: GREEN, clip: 'polygon(100% 100%, 0 100%, 100% 0)' },
  { pos: 'bottom-0 left-0', size: 'h-24 w-28 sm:h-28 sm:w-32', color: YELLOW, clip: 'polygon(0 100%, 0 0, 100% 100%)' }
]

export default function GameLibrary({ onSelect }) {
  return (
    <motion.div
      className="absolute inset-0 z-10 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="library-scroll absolute inset-0 z-10 overflow-y-auto">
        <div className="library-stage min-h-full flex flex-col items-center justify-center px-4 py-10 text-center">
          <h2 className="pop-in delay-title font-outfit text-[#0e0e10] font-black tracking-[-0.03em] text-[clamp(1.9rem,6vw,3.4rem)] leading-[1.08] [text-shadow:0_10px_30px_rgba(255,255,255,0.6)] mb-6 sm:mb-8">
            Biblioteca de Juegos
          </h2>

          <div className="pop-in delay-card w-full flex justify-center">
            <motion.button
              type="button"
              onClick={() => onSelect(JUEGO)}
              whileHover={{ scale: 1.015, y: -4 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="relative w-full max-w-[320px] sm:max-w-[380px] aspect-[4/5] bg-white rounded-[26px] overflow-hidden shadow-[0_30px_70px_-20px_rgba(0,0,0,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0038FF] focus-visible:ring-offset-4 focus-visible:ring-offset-white"
              aria-label="Abrir ¡EY, VOS!"
            >
              {/* Bloques geométricos diagonales en las esquinas */}
              {corners.map((c, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  className={`absolute ${c.pos} ${c.size}`}
                  style={{ backgroundColor: c.color, clipPath: c.clip }}
                />
              ))}

              {/* Contenido central */}
              <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 sm:px-10 text-center">
                <h3 className="font-outfit font-black uppercase leading-[0.82] tracking-[-0.03em] text-[clamp(2.6rem,11vw,4.4rem)] sm:text-[clamp(3rem,8vw,4.6rem)]">
                  {headline.map((l, i) => (
                    l.char === ' ' ? (
                      <span key={i} className="inline-block w-2 sm:w-3" />
                    ) : (
                      <span key={i} style={{ color: l.color }}>{l.char}</span>
                    )
                  ))}
                </h3>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
