import { motion } from 'framer-motion'
import Cronometro from './components/Cronometro'
import Dado from './components/Dado'
import ContadorPuntos from './components/ContadorPuntos'
import Cronometro40 from './components/Cronometro40'
import Manual from './components/Manual'
import ManualEyVos from './components/ManualEyVos'

const COMPONENTS = {
  cronometro: Cronometro,
  dado: Dado,
  contador: ContadorPuntos,
  cronometro40: Cronometro40,
  manual: Manual,
  manualeyos: ManualEyVos,
}

function GameFunction({ game, functionData, onBack }) {
  const Selected = COMPONENTS[functionData.component]

  return (
    <motion.div
      className="absolute inset-0 p-4 sm:p-6 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center justify-between mb-4 sm:mb-6 gap-3">
        <motion.button
          onClick={onBack}
          whileTap={{ scale: 0.95 }}
          className="glass-effect px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-white text-sm sm:text-base font-semibold flex items-center gap-2"
          aria-label="Salir a la selección de funciones"
          title="Salir"
        >
          <span className="text-lg sm:text-xl" aria-hidden="true">←</span>
          Salir
        </motion.button>
        <div className="text-white/80 text-sm sm:text-base font-semibold truncate">
          {game?.name} · {functionData?.name}
        </div>
      </div>
      <div className="w-full grid place-items-center">
        <div className="w-full">
          {Selected ? <Selected onExit={onBack} /> : <div className="text-gray-400">Componente no encontrado</div>}
        </div>
      </div>
    </motion.div>
  )
}

export default GameFunction
