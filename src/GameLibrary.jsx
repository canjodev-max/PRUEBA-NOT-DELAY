import { motion } from 'framer-motion'

const games = [
  {
    id: 1,
    name: 'TELEPATUTTI',
    icon: '🧠',
    color: 'from-verde to-turquesa',
    functions: [
      { id: 3, name: 'Contador', icon: '📊', component: 'contador' },
      { id: 2, name: 'Cronómetro', icon: '⏲️', component: 'cronometro40' },
      { id: 1, name: 'Manual', icon: '📖', component: 'manual' }
    ]
  },
  {
    id: 2,
    name: '¡EY, VOS!',
    icon: '🎯',
    color: 'from-amarillo to-naranja',
    functions: [
      { id: 1, name: 'Dado', icon: '🎲', component: 'dado' },
      { id: 2, name: 'Cronómetro', icon: '⏱️', component: 'cronometro' },
      { id: 3, name: 'Manual', icon: '📖', component: 'manualeyos' }
    ]
  }
]

export default function GameLibrary({ onSelect }) {
  return (
    <motion.div
      className="absolute inset-0 p-4 sm:p-6 md:p-8 overflow-y-auto flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <h2 className="text-white font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-6 sm:mb-8 md:mb-10 text-center">
        Biblioteca de Juegos
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-3xl mx-auto">
        {games.map((g) => (
          <motion.button
            key={g.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(g)}
            className={`glass-effect rounded-xl sm:rounded-2xl p-5 sm:p-6 text-center bg-gradient-to-r ${g.color} bg-clip-text text-transparent min-h-[120px] sm:min-h-[140px] flex flex-col justify-center items-center`}
            aria-label={`Abrir ${g.name}`}
          >
            <div className="text-4xl mb-2" aria-hidden="true">{g.icon}</div>
            <div className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center">{g.name}</div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  )
}
