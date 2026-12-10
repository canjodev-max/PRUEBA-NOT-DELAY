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

// Bloques diagonales en orden Red -> Blue -> Yellow -> Green, repetido.
const corners = [
  { pos: 'top-0 left-0', size: 'h-28 w-32 sm:h-32 sm:w-36', color: RED, clip: 'polygon(0 0, 100% 0, 0 100%)' },
  { pos: 'top-0 left-0', size: 'h-16 w-20 sm:h-20 sm:w-24', color: BLUE, clip: 'polygon(0 0, 100% 0, 0 100%)' },
  { pos: 'top-0 right-0', size: 'h-28 w-32 sm:h-32 sm:w-36', color: YELLOW, clip: 'polygon(0 0, 100% 0, 100% 100%)' },
  { pos: 'top-0 right-0', size: 'h-16 w-20 sm:h-20 sm:w-24', color: GREEN, clip: 'polygon(0 0, 100% 0, 100% 100%)' },
  { pos: 'bottom-0 right-0', size: 'h-28 w-32 sm:h-32 sm:w-36', color: RED, clip: 'polygon(100% 100%, 0 100%, 100% 0)' },
  { pos: 'bottom-0 right-0', size: 'h-16 w-20 sm:h-20 sm:w-24', color: BLUE, clip: 'polygon(100% 100%, 0 100%, 100% 0)' },
  { pos: 'bottom-0 left-0', size: 'h-28 w-32 sm:h-32 sm:w-36', color: YELLOW, clip: 'polygon(0 100%, 0 0, 100% 100%)' },
  { pos: 'bottom-0 left-0', size: 'h-16 w-20 sm:h-20 sm:w-24', color: GREEN, clip: 'polygon(0 100%, 0 0, 100% 100%)' }
]

const blades = [
  { className: 'blade--blue', angle: '0deg' },
  { className: 'blade--green', angle: '90deg' },
  { className: 'blade--yellow', angle: '180deg' },
  { className: 'blade--red', angle: '270deg' }
]

const glows = ['glow-1', 'glow-2', 'glow-3', 'glow-4']

const dots = [RED, BLUE, YELLOW, GREEN]

export default function GameLibrary({ onSelect }) {
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden bg-[#050506]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Fondo: láminas de color abiertas y resplandores */}
      <div className="library-backdrop" aria-hidden="true">
        {glows.map((g) => (
          <div key={g} className={`ambient-glow ${g}`} />
        ))}
        {blades.map((b) => (
          <div
            key={b.className}
            className={`deco-blade ${b.className}`}
            style={{ '--angle': b.angle }}
          />
        ))}
      </div>

      <div className="library-scroll absolute inset-0 z-10 overflow-y-auto">
        <div className="library-stage min-h-full flex flex-col items-center justify-center px-4 py-10 text-center">
          <h2 className="pop-in delay-title font-outfit text-white font-black tracking-[-0.03em] text-[clamp(1.9rem,6vw,3.4rem)] leading-[1.08] [text-shadow:0_10px_30px_rgba(0,0,0,0.6)] mb-6 sm:mb-8">
            Biblioteca de Juegos
          </h2>

          <div className="pop-in delay-card w-full flex justify-center">
            <motion.button
              type="button"
              onClick={() => onSelect(JUEGO)}
              whileHover={{ scale: 1.015, y: -4 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="relative w-full max-w-[320px] sm:max-w-[380px] aspect-[4/5] bg-white rounded-[26px] overflow-hidden shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0038FF] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050506]"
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

                {/* Banner azul con textura de pincel */}
                <div className="brush-banner mt-6 sm:mt-7 w-full max-w-[280px] rotate-[-1.2deg] px-5 py-2.5 sm:py-3">
                  <span className="relative z-10 block text-white font-outfit font-black uppercase tracking-[0.12em] text-[11px] sm:text-xs md:text-sm whitespace-nowrap">
                    TE VAS A DIVERTIR
                  </span>
                </div>

                {/* Acentos secundarios: puntos de paleta */}
                <div className="absolute bottom-5 inset-x-0 flex items-center justify-center gap-1.5" aria-hidden="true">
                  {dots.map((d) => (
                    <span key={d} className="block w-2 h-2 rotate-45" style={{ backgroundColor: d }} />
                  ))}
                </div>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
