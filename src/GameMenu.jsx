import { motion } from 'framer-motion'

const ACCENTS = ['#E60012', '#0038FF', '#FFCC00', '#00B140']

export default function GameMenu({ game, onBack, onSelectFunction }) {
  return (
    <motion.div
      className="absolute inset-0 z-10 p-4 sm:p-6 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="w-full flex items-center gap-2 sm:gap-3 mb-6 sm:mb-9 flex-wrap bg-white/90 backdrop-blur-md border border-black/10 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm">
          <motion.button
            onClick={onBack}
            whileTap={{ scale: 0.95 }}
            className="bg-[#0038FF] shadow-md w-11 h-11 sm:w-12 sm:h-12 rounded-full text-white text-xl sm:text-2xl flex-shrink-0"
            aria-label="Volver a la biblioteca"
            title="Volver"
          >
            ←
          </motion.button>
          <h2 className="font-outfit text-[#0e0e10] font-black text-2xl sm:text-3xl md:text-4xl flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className="flex items-center gap-2">
              <span aria-hidden="true">{game.icon}</span> {game.name}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {game.functions.map((f, i) => {
            const accent = ACCENTS[i % ACCENTS.length]
            return (
              <motion.button
                key={f.id}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                onClick={() => onSelectFunction(f)}
                className="relative overflow-hidden bg-white rounded-2xl p-5 sm:p-6 text-center text-[#0e0e10] min-h-[140px] sm:min-h-[160px] flex flex-col justify-center items-center border border-black/10 shadow-[0_20px_45px_-28px_rgba(0,0,0,0.55)]"
                aria-label={`Abrir ${f.name} de ${game.name}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 w-20 h-20 sm:w-24 sm:h-24"
                  style={{ backgroundColor: accent, clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-1.5"
                  style={{ backgroundColor: accent }}
                />
                <div className="relative z-10 text-4xl sm:text-5xl md:text-6xl mb-2 sm:mb-3" aria-hidden="true">{f.icon}</div>
                <div className="relative z-10 font-outfit text-xl sm:text-2xl md:text-3xl font-black">{f.name}</div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
