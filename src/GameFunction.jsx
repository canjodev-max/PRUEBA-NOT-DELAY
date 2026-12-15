import { motion } from 'framer-motion'
import Cronometro from './components/Cronometro'
import Dado from './components/Dado'
import ManualEyVos from './components/ManualEyVos'

const COMPONENTS = {
  cronometro: Cronometro,
  dado: Dado,
  manualeyos: ManualEyVos,
}

function GameFunction({ game, functionData, onBack }) {
  const Selected = COMPONENTS[functionData.component]

  return (
    <motion.div
      className="absolute inset-0 z-10 p-4 sm:p-6 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="max-w-5xl mx-auto">
        <div className="w-full flex items-center justify-between mb-4 sm:mb-6 gap-3 bg-white/90 backdrop-blur-md border border-black/10 rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <motion.button
              onClick={onBack}
              whileTap={{ scale: 0.95 }}
              className="bg-[#0038FF] shadow-md px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-white text-sm sm:text-base font-bold flex items-center gap-2"
              aria-label="Salir a la selección de funciones"
              title="Salir"
            >
              <span className="text-lg sm:text-xl" aria-hidden="true">←</span>
              Salir
            </motion.button>
            <div id="game-header-controls" className="flex items-center gap-2" />
          </div>
          <div className="font-outfit text-[#0e0e10]/60 text-sm sm:text-base font-bold truncate">
            {game?.name} · {functionData?.name}
          </div>
        </div>
        <div className="w-full grid place-items-center">
          <div className="w-full">
            {Selected ? <Selected onExit={onBack} /> : <div className="text-[#0e0e10]/60">Componente no encontrado</div>}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default GameFunction
